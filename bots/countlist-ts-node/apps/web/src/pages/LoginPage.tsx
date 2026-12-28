import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Wallet, Send } from 'lucide-react';
import { useAppDispatch } from '@/hooks/useAppSelector';
import { setAuth } from '@/store/slices/auth.slice';
import { authApi } from '@/services/api';
import { isMiniApp } from '@/utils/telegram';
import toast from 'react-hot-toast';

const BOT_USERNAME = import.meta.env.VITE_TELEGRAM_BOT_USERNAME || 'HISOBOTCHIM_BOT';
// Login Widget faqat BotFather'da /setdomain qilingan domenda ishlaydi — ataylab yoqilmasa ko'rsatmaymiz.
const WIDGET_ENABLED = import.meta.env.VITE_TELEGRAM_LOGIN_WIDGET === '1';

declare global {
  interface Window {
    onTelegramAuth?: (user: Record<string, unknown>) => void;
  }
}

export function LoginPage() {
  const [loading, setLoading] = useState(false);
  const widgetRef = useRef<HTMLDivElement>(null);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  // Widget ham, bot havolasi ham bir xil javob qaytaradi — kirishni bitta joyda yakunlaymiz.
  const finishLogin = useCallback(async (request: Promise<{ data: any }>) => {
    setLoading(true);
    try {
      const { data } = await request;
      const payload = data.data || data;
      dispatch(setAuth({
        user: payload.user,
        accessToken: payload.accessToken,
        refreshToken: payload.refreshToken,
      }));
      toast.success(`Xush kelibsiz, ${payload.user.firstName}!`);
      // Mini App — telefonda tez tahrir uchun: to'g'ri «Tarix»ga.
      navigate(isMiniApp() ? '/history' : '/');
    } catch (err: any) {
      toast.error(err.response?.data?.message || `Kirish muvaffaqiyatsiz: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [dispatch, navigate]);

  // Bot menyusidagi tugma (Mini App) orqali ochilgan bo'lsa — Telegram initData'ni
  // imzolab beradi, server tekshiradi: widget ham, /setdomain ham kerak emas.
  // Oddiy brauzerda initData bo'sh — pastdagi widget/havola ishlaydi.
  const inMiniApp = !!window.Telegram?.WebApp?.initData;
  // Bir martalik: effekt ikki marta ishlasa (React StrictMode) bir soniyada
  // ikki login ketib, bir xil refresh token 409 "Duplicate entry" berardi.
  const webAppLoginStarted = useRef(false);
  useEffect(() => {
    const webApp = window.Telegram?.WebApp;
    if (!webApp?.initData || webAppLoginStarted.current) return;
    webAppLoginStarted.current = true;
    webApp.ready?.();
    webApp.expand?.();
    void finishLogin(authApi.loginWebApp(webApp.initData));
  }, [finishLogin]);

  // Bot /login bergan havola: /login#token=... . Token # dan keyin keladi —
  // serverga ham, loglarga ham tushmaydi. O'qigach manzil satridan darhol
  // o'chiramiz: tarixda va "ulashish"da qolib ketmasin.
  // hashchange: login sahifasi ochiq turgan oynaga havola qo'yilsa sahifa qayta yuklanmaydi.
  useEffect(() => {
    const loginFromHash = () => {
      const match = window.location.hash.match(/(?:^#|&)token=([^&]+)/);
      if (!match) return;
      window.history.replaceState(null, '', window.location.pathname);
      void finishLogin(authApi.loginBotLink(decodeURIComponent(match[1])));
    };
    loginFromHash();
    window.addEventListener('hashchange', loginFromHash);
    return () => window.removeEventListener('hashchange', loginFromHash);
  }, [finishLogin]);

  useEffect(() => {
    if (inMiniApp || !WIDGET_ENABLED || !widgetRef.current) return;

    // Kirish ma'lumotini Telegram imzolaydi — ID ni qo'lda yozib kirish
    // (avvalgi forma) istalgan odamga boshqaning akkauntini ochib berardi.
    window.onTelegramAuth = (user) => { void finishLogin(authApi.loginTelegram(user)); };

    const script = document.createElement('script');
    script.src = 'https://telegram.org/js/telegram-widget.js?22';
    script.async = true;
    script.setAttribute('data-telegram-login', BOT_USERNAME);
    script.setAttribute('data-size', 'large');
    script.setAttribute('data-radius', '12');
    script.setAttribute('data-request-access', 'write');
    script.setAttribute('data-onauth', 'onTelegramAuth(user)');
    script.onerror = () => toast.error("Telegram widget yuklanmadi: telegram.org ga ulanishni tekshiring");
    widgetRef.current.appendChild(script);

    const container = widgetRef.current;
    return () => {
      container.innerHTML = '';
      delete window.onTelegramAuth;
    };
  }, [finishLogin, inMiniApp]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-brand-900 flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-brand-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative w-full max-w-md"
      >
        {/* Card */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8">
          {/* Logo */}
          <div className="flex flex-col items-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.1 }}
              className="w-16 h-16 bg-brand-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-brand-500/30"
            >
              <Wallet size={28} className="text-white" />
            </motion.div>
            <h1 className="text-2xl font-bold text-white">Countlist</h1>
            <p className="text-slate-400 text-sm mt-1">Xarajatlaringizni boshqaring</p>
          </div>

          {loading ? (
            <p role="status" className="text-center text-slate-300 text-sm py-4">Kirilmoqda...</p>
          ) : (
            <>
              <a
                href={`https://t.me/${BOT_USERNAME}?start=login`}
                className="btn-primary w-full py-3 text-base"
              >
                <Send size={18} /> Telegram orqali kirish
              </a>
              <p className="text-center text-slate-400 text-sm mt-4">
                Bot shaxsiy chatda kirish havolasini yuboradi (10 daqiqa amal qiladi). Kelmasa, unga{' '}
                <code className="text-slate-200">/login</code> yozing.
              </p>
            </>
          )}
          {WIDGET_ENABLED && <div ref={widgetRef} className="flex justify-center mt-6 min-h-[48px]" />}
        </div>
      </motion.div>
    </div>
  );
}
