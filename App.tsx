import { useCallback, useEffect, useRef, useState } from 'react';
import {
  LightboxModal,
  MainHeader,
  MusicDock,
  SiteFooter,
  Toast,
  TopUtilityBar,
  YaldaModal,
} from './components/Layout';
import {
  AboutPage,
  CalendarPage,
  ContactPage,
  GalleryPage,
  HomePage,
  NewsPage,
  RegisterPage,
  SchedulePage,
  StaffPage,
} from './components/pages/PublicPages';
import {
  ClassicAdminPage,
  StaffLoginPage,
} from './components/pages/StaffAdminPortal';
import { StudentPortal } from './components/pages/StudentPortal';
import { loadSchoolData, saveSchoolData, THEME_KEY } from './data/seed';
import {
  GalleryItem,
  RouteKey,
  SchoolData,
  StaffMember,
  StudentSession,
} from './types';

const VALID_ROUTES: RouteKey[] = [
  'home',
  'about',
  'news',
  'gallery',
  'schedule',
  'calendar',
  'staff',
  'register',
  'student',
  'stafflogin',
  'contact',
  'admin',
];

function getRouteFromHash(): RouteKey {
  const raw = (window.location.hash || '#home').slice(1) as RouteKey;
  return VALID_ROUTES.includes(raw) ? raw : 'home';
}

export default function App() {
  const [data, setData] = useState<SchoolData>(() => loadSchoolData());
  const [route, setRoute] = useState<RouteKey>(() => getRouteFromHash());
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [studentUser, setStudentUser] = useState<StudentSession | null>(null);
  const [staffUser, setStaffUser] = useState<StaffMember | null>(null);
  const [isAdminAuth, setIsAdminAuth] = useState(false);

  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [yaldaOpen, setYaldaOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [isDark]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(getRouteFromHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((target: RouteKey) => {
    const hash = `#${target}`;
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
    setRoute(target);
    window.scrollTo(0, 0);
  }, []);

  const dataRef = useRef<SchoolData>(data);
  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  const updateData = useCallback(
    (updater: (prev: SchoolData) => SchoolData): boolean => {
      const next = updater(dataRef.current);
      const persisted = saveSchoolData(next);
      if (!persisted) {
        showToast('حافظه مرورگر پر است؛ تصویر کوچک‌تری انتخاب کنید');
        return false;
      }
      dataRef.current = next;
      setData(next);
      return true;
    },
    [showToast]
  );

  const handleJoinFestival = useCallback(
    (festivalIndex: number) => {
      if (!studentUser) return;
      const fest = data.festivals[festivalIndex];
      if (!fest) return;
      if (
        data.festReg.some(
          (x) => x.c === studentUser.c && x.title === fest.t
        )
      ) {
        showToast('قبلاً در این جشنواره ثبت‌نام کرده‌اید');
        return;
      }
      const ok = updateData((prev) => ({
        ...prev,
        festReg: [
          ...prev.festReg,
          { c: studentUser.c, n: studentUser.n, title: fest.t },
        ],
      }));
      if (ok) showToast('ثبت‌نام جشنواره با موفقیت انجام شد');
    },
    [data.festivals, data.festReg, showToast, studentUser, updateData]
  );

  const handleStaffLogout = useCallback(() => {
    setIsAdminAuth(false);
    setStaffUser(null);
  }, []);

  const renderPage = () => {
    switch (route) {
      case 'home':
        return <HomePage data={data} onNavigate={navigate} />;
      case 'about':
        return <AboutPage data={data} />;
      case 'news':
        return <NewsPage data={data} />;
      case 'gallery':
        return (
          <GalleryPage
            data={data}
            onOpenLightbox={(item) => setLightboxItem(item)}
          />
        );
      case 'schedule':
        return <SchedulePage data={data} />;
      case 'calendar':
        return <CalendarPage data={data} />;
      case 'staff':
        return <StaffPage data={data} />;
      case 'register':
        return (
          <RegisterPage
            onSubmit={(entry) =>
              updateData((prev) => ({ ...prev, reg: [...prev.reg, entry] }))
            }
            onToast={showToast}
          />
        );
      case 'contact':
        return (
          <ContactPage
            data={data}
            onSubmit={(entry) =>
              updateData((prev) => ({ ...prev, msg: [...prev.msg, entry] }))
            }
            onToast={showToast}
          />
        );
      case 'student':
        return (
          <StudentPortal
            data={data}
            studentUser={studentUser}
            onLogin={setStudentUser}
            onLogout={() => setStudentUser(null)}
            onJoinFestival={handleJoinFestival}
            onNavigate={navigate}
            onToast={showToast}
          />
        );
      case 'stafflogin':
        return (
          <StaffLoginPage
            data={data}
            isAdminAuth={isAdminAuth}
            staffUser={staffUser}
            onStaffLogin={(member) => {
              setStaffUser(member);
              setIsAdminAuth(true);
            }}
            onStaffSignup={(req) =>
              updateData((prev) => ({
                ...prev,
                staffRequests: [...prev.staffRequests, req],
              }))
            }
            onUpdate={updateData}
            onUpdateStaffUser={setStaffUser}
            onLogout={handleStaffLogout}
            onToast={showToast}
          />
        );
      case 'admin':
        return (
          <ClassicAdminPage
            data={data}
            isAdminAuth={isAdminAuth}
            staffUser={staffUser}
            onAuth={() => setIsAdminAuth(true)}
            onUpdate={updateData}
            onUpdateStaffUser={setStaffUser}
            onLogout={handleStaffLogout}
            onToast={showToast}
          />
        );
      default:
        return <HomePage data={data} onNavigate={navigate} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col pb-28 bg-light-surface text-light-on-surface dark:bg-dark-surface dark:text-dark-on-surface">
      <TopUtilityBar
        info={data.info}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onOpenYalda={() => setYaldaOpen(true)}
      />
      <MainHeader activeRoute={route} onNavigate={navigate} />
      <main className="flex-1">{renderPage()}</main>
      <SiteFooter info={data.info} onNavigate={navigate} onToast={showToast} />

      <Toast message={toastMsg} />
      <LightboxModal
        item={lightboxItem}
        onClose={() => setLightboxItem(null)}
      />
      <YaldaModal open={yaldaOpen} onClose={() => setYaldaOpen(false)} />
      <MusicDock audioUrl={data.info.audioUrl} />
    </div>
  );
}
