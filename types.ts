export type RouteKey =
  | 'home'
  | 'about'
  | 'news'
  | 'gallery'
  | 'schedule'
  | 'calendar'
  | 'staff'
  | 'register'
  | 'student'
  | 'stafflogin'
  | 'contact'
  | 'admin';

export type AdminTabKey =
  | 'news'
  | 'gal'
  | 'staff'
  | 'sch'
  | 'cal'
  | 'fest'
  | 'freg'
  | 'staffreq'
  | 'reg'
  | 'msg'
  | 'set';

export interface SchoolInfo {
  phone: string;
  addr: string;
  msg: string;
  pw: string;
  audioUrl: string;
}

export interface NewsItem {
  t: string;
  d: string;
  x: string;
  i: string;
  k: 'خبر' | 'اطلاعیه' | string;
}

export interface GalleryItem {
  c: string;
  i: string;
}

export interface StaffMember {
  n: string;
  r: string;
  p: string;
  i: string;
  pw?: string;
}

export interface CalendarEvent {
  d: string;
  t: string;
}

export interface StudentRegistration {
  n: string;
  f: string;
  c: string;
  g: string;
  p: string;
}

export interface ContactMessage {
  n: string;
  p: string;
  m: string;
}

export interface Festival {
  t: string;
  d: string;
  x: string;
}

export interface FestivalRegistration {
  c: string;
  n: string;
  title: string;
}

export interface StaffRequest {
  n: string;
  r: string;
  p: string;
  pw: string;
}

export interface SchoolData {
  info: SchoolInfo;
  news: NewsItem[];
  gal: GalleryItem[];
  staff: StaffMember[];
  days: string[];
  sch: string[][];
  cal: CalendarEvent[];
  reg: StudentRegistration[];
  msg: ContactMessage[];
  festivals: Festival[];
  festReg: FestivalRegistration[];
  staffRequests: StaffRequest[];
}

export interface StudentSession {
  c: string;
  n: string;
}

export interface NavItem {
  key: RouteKey;
  label: string;
  icon: string;
}
