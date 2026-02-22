/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Heart,
  Share2,
  ChevronLeft,
  MapPin,
  Phone,
  MessageCircle,
  PawPrint,
  Check,
  ChevronRight,
  Search,
  SlidersHorizontal,
  User,
  Home,
  Settings,
  ShieldCheck,
  CheckCircle2,
  Stethoscope,
  Send,
  PlusCircle,
  MoreHorizontal
} from 'lucide-react';

// --- Types ---
type Pet = {
  id: string;
  name: string;
  breed: string;
  age: string;
  type: 'dog' | 'cat';
  featured?: boolean;
  tag?: string;
  dist: string;
  img: string;
  liked?: boolean;
};

type View = 'home' | 'details' | 'form' | 'chat' | 'profile' | 'admin' | 'notifications';

type Notification = {
  id: number;
  user_id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

type Application = {
  id: number;
  user_id: string;
  pet_id: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  pets?: Pet;
  users?: UserProfile;
};

type UserProfile = {
  id: string;
  email: string;
  name: string;
  avatar_url: string;
  role: 'user' | 'admin';
};

const API_BASE = 'http://localhost:3001/api';
// Initial state helper
const getInitialUser = () => {
  const saved = localStorage.getItem('pawshome_user');
  return saved ? JSON.parse(saved) : null;
};

// --- Components ---

const Navbar = ({ currentView, setView, unreadCount }: { currentView: View, setView: (v: View) => void, unreadCount: number }) => {
  const navItems = [
    { id: 'home', icon: Home, label: '首頁' },
    { id: 'chat', icon: MessageCircle, label: '訊息', badge: 2 },
    { id: 'profile', icon: User, label: '個人中心', badge: unreadCount > 0 ? unreadCount : 0 },
  ];

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white/80 backdrop-blur-lg border-t border-slate-100 px-6 pb-8 pt-3 flex justify-between items-center z-50">
      {navItems.map((item) => (
        <button
          key={item.id}
          onClick={() => setView(item.id as View)}
          className={`flex flex-col items-center gap-1 transition-colors ${currentView === item.id ? 'text-[#e6c519]' : 'text-slate-400'
            }`}
        >
          <div className="relative">
            <item.icon size={24} fill={currentView === item.id ? 'currentColor' : 'none'} />
            {item.badge && item.badge > 0 && (
              <span className="absolute -top-1 -right-1.5 w-4 h-4 bg-[#e6c519] text-white text-[10px] flex items-center justify-center font-bold rounded-full border border-white">
                {item.badge}
              </span>
            )}
          </div>
          <span className="text-[10px] font-bold uppercase tracking-tight">{item.label}</span>
        </button>
      ))}
    </nav>
  );
};

const HomeView = ({ setView, onSelectPet, likedPetIds, onToggleLike, pets }: {
  setView: (v: View) => void,
  onSelectPet: (id: string) => void,
  likedPetIds: string[],
  onToggleLike: (id: string) => void,
  pets: Pet[]
}) => {
  const [category, setCategory] = useState<'all' | 'dog' | 'cat'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPets = pets.filter(pet => {
    const matchesCategory = category === 'all' || pet.type === category;
    const matchesSearch = pet.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pet.breed.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const featuredPets = filteredPets.filter(pet => pet.featured);
  const nearbyPets = filteredPets.filter(pet => !pet.featured);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 pb-24">
      <header className="pt-12 px-4 pb-4 bg-[#0A192F] text-white sticky top-0 z-20">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <MapPin size={18} className="text-[#007AFF]" />
            <h3 className="text-sm font-semibold flex items-center gap-1">台北市, 台灣</h3>
          </div>
          <button onClick={() => setView('profile')} className="relative">
            <User size={20} className="text-slate-300" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-[#007AFF] rounded-full border border-[#0A192F]"></span>
          </button>
        </div>
        <div className="relative mb-4">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-800/50 border-none rounded-lg py-2.5 pl-10 pr-10 text-xs text-white placeholder:text-slate-400 focus:ring-1 focus:ring-[#007AFF]"
            placeholder="尋找您最好的朋友..."
          />
          <SlidersHorizontal size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
        </div>
        <div className="flex gap-3 overflow-x-auto hide-scrollbar">
          <button
            onClick={() => setCategory('all')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-full whitespace-nowrap text-[10px] font-bold transition-colors ${category === 'all' ? 'bg-[#007AFF] text-white' : 'bg-slate-800 text-slate-400'
              }`}
          >
            <PawPrint size={14} /> 全部
          </button>
          <button
            onClick={() => setCategory('dog')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-full whitespace-nowrap text-[10px] font-bold transition-colors ${category === 'dog' ? 'bg-[#007AFF] text-white' : 'bg-slate-800 text-slate-400'
              }`}
          >
            狗狗
          </button>
          <button
            onClick={() => setCategory('cat')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-full whitespace-nowrap text-[10px] font-bold transition-colors ${category === 'cat' ? 'bg-[#007AFF] text-white' : 'bg-slate-800 text-slate-400'
              }`}
          >
            貓咪
          </button>
        </div>
      </header>

      <main className="px-4 mt-6">
        {featuredPets.length > 0 && (
          <>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold tracking-tight text-[#0A192F] uppercase">精選寵物</h2>
              <button className="text-[#007AFF] text-[10px] font-bold">查看全部</button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {featuredPets.map(pet => (
                <div
                  key={pet.id}
                  onClick={() => onSelectPet(pet.id)}
                  className="relative aspect-[3/4] rounded-xl overflow-hidden shadow-sm border border-slate-200 cursor-pointer"
                >
                  <img
                    className="w-full h-full object-cover"
                    src={pet.img}
                    alt={pet.name}
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <p className="text-xs font-bold">{pet.name}</p>
                    <p className="text-[10px] opacity-90">{pet.breed} • {pet.age}</p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleLike(pet.id);
                    }}
                    className="absolute top-2 left-2 p-1.5 bg-black/20 backdrop-blur-md rounded-full text-white"
                  >
                    <Heart size={14} className={likedPetIds.includes(pet.id) ? "fill-[#e6c519] text-[#e6c519]" : ""} />
                  </button>
                  <span className="absolute top-2 right-2 bg-[#007AFF] text-[8px] text-white px-1.5 py-0.5 rounded font-bold uppercase">{pet.tag}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {nearbyPets.length > 0 && (
          <>
            <h2 className="text-sm font-bold tracking-tight mt-8 mb-4 text-[#0A192F] uppercase">您附近的寵物</h2>
            <div className="space-y-3">
              {nearbyPets.map((pet) => (
                <div
                  key={pet.id}
                  onClick={() => onSelectPet(pet.id)}
                  className="bg-white p-3 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4 cursor-pointer hover:bg-slate-50 transition-colors"
                >
                  <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0">
                    <img className="w-full h-full object-cover" src={pet.img} alt={pet.name} referrerPolicy="no-referrer" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <h4 className="text-sm font-bold text-[#0A192F]">{pet.name}</h4>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleLike(pet.id);
                        }}
                        className="p-1 -m-1"
                      >
                        <Heart size={18} className={likedPetIds.includes(pet.id) ? "text-[#007AFF] fill-[#007AFF]" : "text-slate-300"} />
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-500 font-medium mt-1">{pet.breed} • {pet.age}</p>
                    <div className="flex items-center gap-1 mt-2 text-[#007AFF]">
                      <MapPin size={12} />
                      <span className="text-[10px] font-bold">{pet.dist}</span>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-slate-300" />
                </div>
              ))}
            </div>
          </>
        )}

        {filteredPets.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <PawPrint size={48} className="mb-4 opacity-20" />
            <p className="text-sm font-medium">找不到符合條件的寵物</p>
          </div>
        )}
      </main>
    </div>
  );
};

const DetailsView = ({ setView, pet, likedPetIds, onToggleLike }: {
  setView: (v: View) => void,
  pet: any,
  likedPetIds: string[],
  onToggleLike: (id: string) => void
}) => {
  const isLiked = likedPetIds.includes(pet.id);
  return (
    <div className="relative flex flex-col min-h-screen bg-white pb-32">
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-4 bg-gradient-to-b from-black/40 to-transparent">
        <button onClick={() => setView('home')} className="flex items-center justify-center size-10 rounded-full bg-white/20 backdrop-blur-md text-white">
          <ChevronLeft size={24} />
        </button>
        <div className="flex gap-2">
          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({ title: pet.name, text: `看看這隻可愛的${pet.breed}！`, url: window.location.href });
              } else {
                alert('已複製分享鏈結！');
              }
            }}
            className="flex items-center justify-center size-10 rounded-full bg-white/20 backdrop-blur-md text-white"
          >
            <Share2 size={20} />
          </button>
          <button
            onClick={() => onToggleLike(pet.id)}
            className="flex items-center justify-center size-10 rounded-full bg-white/20 backdrop-blur-md text-white"
          >
            <Heart size={20} className={isLiked ? "fill-[#e6c519] text-[#e6c519]" : ""} />
          </button>
        </div>
      </div>

      <div className="relative w-full aspect-[4/5] overflow-hidden rounded-b-3xl">
        <img
          className="w-full h-full object-cover"
          src={pet.img}
          alt={pet.name}
          referrerPolicy="no-referrer"
        />
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-1.5 px-3 py-1.5 bg-black/20 backdrop-blur-sm rounded-full">
          <div className="size-2 rounded-full bg-[#e6c519]"></div>
          <div className="size-2 rounded-full bg-white/50"></div>
          <div className="size-2 rounded-full bg-white/50"></div>
          <div className="size-2 rounded-full bg-white/50"></div>
        </div>
      </div>

      <div className="px-6 pt-6">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">{pet.name}</h1>
          <div className="flex items-center gap-1 text-[#e6c519] font-semibold">
            <MapPin size={14} />
            <span className="text-sm italic">距離 {pet.dist}</span>
          </div>
        </div>
        <p className="text-lg text-slate-500 font-medium mb-6">{pet.breed}</p>

        <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-2">
          {[
            { label: '年齡', value: pet.age },
            { label: '性別', value: '女生' },
            { label: '體重', value: '28 公斤' }
          ].map((item, i) => (
            <div key={i} className="flex flex-col items-center justify-center min-w-[100px] h-20 bg-[#e6c519]/10 rounded-2xl border border-[#e6c519]/20">
              <span className="text-[10px] font-bold text-[#e6c519] uppercase tracking-widest mb-1">{item.label}</span>
              <span className="text-base font-bold text-slate-800">{item.value}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 mt-6">
          {[
            { icon: ShieldCheck, text: '已打疫苗' },
            { icon: CheckCircle2, text: '已結紮' },
            { icon: Stethoscope, text: '已植晶片' }
          ].map((tag, i) => (
            <div key={i} className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 rounded-full">
              <tag.icon size={16} className="text-[#e6c519]" />
              <span className="text-xs font-bold text-slate-700">{tag.text}</span>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <h3 className="text-xl font-bold text-slate-900 mb-3">{pet.name} 的故事</h3>
          <p className="text-slate-600 leading-relaxed">
            快來認識 {pet.name}，她是一個溫柔的小靈魂，心靈就像她的毛色一樣溫暖。這位的 {pet.breed} 是從當地收容所救出的，目前在寄養家庭中快樂地生活。{pet.name} 是「乖狗狗」的代名詞——她已經養成良好的居家生活習慣，聽得懂基本指令，對小朋友和其他寵物也非常有耐心。
          </p>
          <p className="text-slate-600 leading-relaxed mt-4">
            她最喜歡在公園散步、玩接球遊戲，還有她最愛的消遣：抓肚肚！{pet.name} 正在尋找一個永遠的家，希望能把她無盡的愛分享給喜歡戶外冒險的家人。
          </p>
        </div>

        <div className="mt-10 mb-6">
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="flex items-center gap-3">
              <div className="size-12 rounded-full overflow-hidden bg-slate-200">
                <img
                  className="w-full h-full object-cover"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuA0p2gkTM0GGXneaN0b7MyE_aKZLbFc23Tczf2mc9CCP_rU6M0APuqMUZtLzqA7uVLE6XHsWm3BAQlq_115AHfQjurr-rWGk8bNYKBOe-qwe16v1iCBv_5Py_PKohMJsrUxJxTegZkHoN0ACNb2NKkqhaM9xF5-7SzreB09dbdz3h8cPexkSYXwgL7vv1g9fy9cuTeBoe6gQycNdq_-HH71A-wyZ4CSVDy8l6oRIyBTcLkr0e5yvhnrJgzDx6rO3jH5eM0yv5L9WtW5"
                  alt="Sarah"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <p className="font-bold text-slate-900">Happy Paws 收容所</p>
                <p className="text-[10px] text-slate-500 font-medium">收容單位 • 台北市, 台灣</p>
              </div>
            </div>
            <button
              onClick={() => alert('撥打電話給收容所：02-2345-6789')}
              className="size-10 flex items-center justify-center rounded-full bg-white shadow-sm text-[#e6c519]"
            >
              <Phone size={20} />
            </button>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] p-6 bg-white/80 backdrop-blur-lg border-t border-slate-100 flex items-center gap-4 z-40">
        <button
          onClick={() => setView('chat')}
          className="size-14 flex items-center justify-center rounded-2xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
        >
          <MessageCircle size={24} />
        </button>
        <button
          onClick={() => setView('form')}
          className="flex-1 h-14 bg-[#e6c519] text-slate-900 font-bold text-lg rounded-2xl shadow-lg shadow-[#e6c519]/20 flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
        >
          <span>帶我回家</span>
          <PawPrint size={20} />
        </button>
      </div>
    </div>
  );
};

const FormView = ({ setView, onSubmit }: { setView: (v: View) => void, onSubmit: () => void }) => {
  return (
    <div className="flex flex-col min-h-screen bg-[#f8f8f6] pb-32">
      <header className="sticky top-0 z-10 bg-[#f8f8f6]/80 backdrop-blur-md border-b border-[#e6c519]/10">
        <div className="flex items-center p-4 justify-between max-w-md mx-auto w-full">
          <button onClick={() => setView('details')} className="text-slate-900 flex size-10 items-center justify-center hover:bg-[#e6c519]/10 rounded-full transition-colors">
            <ChevronLeft size={24} />
          </button>
          <h1 className="text-lg font-bold leading-tight tracking-tight flex-1 text-center">領養申請表單</h1>
          <div className="size-10"></div>
        </div>
        <div className="px-6 pb-6 max-w-md mx-auto w-full">
          <div className="flex justify-between items-center mb-6">
            <div className="flex flex-col items-center gap-1.5">
              <div className="size-8 rounded-full bg-[#e6c519] flex items-center justify-center text-white">
                <Check size={16} />
              </div>
              <span className="text-[10px] font-bold text-[#e6c519] uppercase tracking-widest">個人資訊</span>
            </div>
            <div className="h-[2px] flex-1 bg-[#e6c519] mx-2"></div>
            <div className="flex flex-col items-center gap-1.5">
              <div className="size-8 rounded-full border-2 border-[#e6c519] bg-white flex items-center justify-center text-[#e6c519] font-bold text-sm">2</div>
              <span className="text-[10px] font-bold text-slate-900 uppercase tracking-widest">居家環境</span>
            </div>
            <div className="h-[2px] flex-1 bg-slate-200 mx-2"></div>
            <div className="flex flex-col items-center gap-1.5">
              <div className="size-8 rounded-full border-2 border-slate-200 flex items-center justify-center text-slate-400 font-bold text-sm">3</div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">寵物經驗</span>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-end">
              <h2 className="text-2xl font-bold text-slate-900">居家環境</h2>
              <p className="text-[#e6c519] text-sm font-bold">已完成 66%</p>
            </div>
            <div className="h-2 w-full bg-[#e6c519]/20 rounded-full overflow-hidden">
              <div className="h-full bg-[#e6c519] rounded-full transition-all duration-500" style={{ width: '66%' }}></div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-md mx-auto w-full px-6 py-6 space-y-10">
        <p className="text-slate-600 text-base leading-relaxed">
          請與我們分享您未來寵物居住的環境。這有助於我們確保牠們的活動量能與環境達成完美契合。
        </p>

        <section className="space-y-4">
          <label className="text-base font-bold text-slate-900 block">您的居住類型為何？</label>
          <div className="grid grid-cols-2 gap-4">
            {[
              { id: 'house', icon: Home, label: '透天/別墅' },
              { id: 'apartment', icon: Home, label: '公寓/大樓' },
              { id: 'condo', icon: Home, label: '社區大廈' },
              { id: 'other', icon: MoreHorizontal, label: '其他' }
            ].map((item) => (
              <label key={item.id} className="flex flex-col items-center justify-center p-5 border-2 border-slate-100 rounded-2xl cursor-pointer hover:border-[#e6c519]/50 transition-all has-[:checked]:border-[#e6c519] has-[:checked]:bg-[#e6c519]/5">
                <input type="radio" name="housing" className="hidden" defaultChecked={item.id === 'house'} />
                <item.icon size={32} className="text-[#e6c519] mb-3" />
                <span className="text-sm font-bold">{item.label}</span>
              </label>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <label className="text-base font-bold text-slate-900 block">您是否有安全的院子或戶外空間？</label>
          <div className="flex gap-4">
            <label className="flex-1 flex items-center justify-center p-4 border-2 border-slate-100 rounded-2xl cursor-pointer has-[:checked]:border-[#e6c519] has-[:checked]:bg-[#e6c519]/5">
              <input type="radio" name="yard" className="hidden" defaultChecked />
              <span className="font-bold">是</span>
            </label>
            <label className="flex-1 flex items-center justify-center p-4 border-2 border-slate-100 rounded-2xl cursor-pointer has-[:checked]:border-[#e6c519] has-[:checked]:bg-[#e6c519]/5">
              <input type="radio" name="yard" className="hidden" />
              <span className="font-bold">否</span>
            </label>
          </div>
          <div className="mt-4">
            <label className="text-sm font-bold text-slate-500 mb-2 block">如果是，請說明圍欄狀況與空間大小</label>
            <textarea
              className="w-full rounded-xl border-slate-200 bg-white focus:ring-[#e6c519] focus:border-[#e6c519] text-sm p-4 h-28 placeholder:text-slate-300"
              placeholder="例如：約兩坪的陽台、1.8米高的木質圍欄、中型草地區..."
            ></textarea>
          </div>
        </section>

        <section className="p-6 bg-[#e6c519]/5 rounded-3xl border border-[#e6c519]/10">
          <label className="text-base font-bold text-slate-900 block mb-4">家中目前有其他寵物嗎？</label>
          <div className="flex flex-col gap-3">
            {['其他狗狗', '貓咪', '小動物（鳥類、倉鼠等）'].map((pet, i) => (
              <label key={i} className="flex items-center gap-3 p-4 bg-white rounded-2xl cursor-pointer border border-transparent shadow-sm hover:border-[#e6c519]/20">
                <input type="checkbox" className="w-5 h-5 rounded text-[#e6c519] focus:ring-[#e6c519]" />
                <span className="text-sm font-bold">{pet}</span>
              </label>
            ))}
          </div>
        </section>
      </main>

      <footer className="mt-auto bg-[#f8f8f6] border-t border-slate-100 pb-10 pt-6 px-6">
        <div className="max-w-md mx-auto w-full flex gap-4">
          <button onClick={() => setView('details')} className="flex-1 py-4 px-6 border border-slate-200 rounded-2xl font-bold text-slate-600 hover:bg-slate-50 transition-colors">
            返回
          </button>
          <button onClick={onSubmit} className="flex-[2] py-4 px-6 bg-[#e6c519] rounded-2xl font-bold text-slate-900 hover:opacity-90 shadow-lg shadow-[#e6c519]/20 transition-all flex items-center justify-center gap-2">
            繼續最後一步
            <ChevronRight size={20} />
          </button>
        </div>
      </footer>
    </div>
  );
};

const ChatView = ({ setView, pet }: { setView: (v: View) => void, pet: any }) => {
  const [messages, setMessages] = useState([
    { id: 1, type: 'received', text: `你好！謝謝你對 ${pet.name} 感興趣。她是一隻非常貼心且充滿活力的狗狗，你想預約時間來看看她嗎？`, time: '上午 10:15' },
    { id: 2, type: 'sent', text: '好啊，我很期待！請問她跟其他狗狗相處得好嗎？我目前家裡有一隻 3 歲大的拉不拉多。', time: '上午 10:18' },
    { id: 3, type: 'received', text: '她跟其他狗狗相處得非常好！她從小就跟另外兩隻中途的小狗一起長大。這是她今天早上玩耍的照片。', image: pet.img, time: '上午 10:20' },
  ]);
  const [inputText, setInputText] = useState('');

  const handleSendMessage = () => {
    if (!inputText.trim()) return;
    const now = new Date();
    const timeStr = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
    setMessages([...messages, { id: Date.now(), type: 'sent', text: inputText, time: timeStr }]);
    setInputText('');
  };

  return (
    <div className="relative flex flex-col h-screen max-w-md mx-auto bg-white shadow-2xl overflow-hidden border-x border-[#e6c519]/10">
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-[#e6c519]/10 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setView('home')} className="p-1 -ml-1 hover:bg-[#e6c519]/10 rounded-full transition-colors">
              <ChevronLeft size={24} />
            </button>
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-cover bg-center border border-[#e6c519]/20" style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuArlTn7pqLAXs3MiJXYzDpFAszyBB8Z3h40KVZBLJonAiota3UeqKoEvmDxEFrsyUns7frqWQwVbqs5ZtJFUVMzhfUBsYDO8qR7yiBIKR-cIoqIZryqWMBWUdhIzDn90KkApPcbMb-tXtg_crhTBI-UnA2EZouwNgRIiX89UIIqe1RviKRRq9r4jPQHi1iRP6SmLgxcMn66naSyg2JAc1PjuoKYcB30nPJmokYmPLYp-BGc5qssDji4DG7fpm7bDYMou6-bWqZm6Lrh")' }}></div>
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-[#e6c519] border-2 border-white rounded-full"></div>
            </div>
            <div className="flex flex-col">
              <h1 className="text-sm font-bold leading-tight">快樂尾巴收容所</h1>
              <span className="text-[10px] font-bold text-[#e6c519] uppercase tracking-widest">在線上</span>
            </div>
          </div>
          <button onClick={() => alert('更多選項')} className="p-2 hover:bg-[#e6c519]/10 rounded-full transition-colors">
            <MoreHorizontal size={20} className="text-slate-600" />
          </button>
        </div>
      </header>

      <div className="bg-[#e6c519]/5 border-b border-[#e6c519]/10 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-cover bg-center shadow-sm" style={{ backgroundImage: `url("${pet.img}")` }}></div>
          <div>
            <h2 className="text-sm font-bold">{pet.name}</h2>
            <p className="text-xs text-slate-500 font-medium">{pet.breed} • {pet.age}</p>
          </div>
        </div>
        <button onClick={() => setView('details')} className="px-4 py-1.5 bg-white border border-[#e6c519]/20 rounded-full text-[11px] font-bold text-[#e6c519] hover:bg-[#e6c519]/5 transition-colors">
          查看基本資料
        </button>
      </div>

      <main className="flex-1 overflow-y-auto p-4 space-y-6 flex flex-col">
        <div className="flex justify-center">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-100 px-3 py-1 rounded-full">今天</span>
        </div>

        {messages.map((msg) => (
          <div key={msg.id} className={`flex items-end gap-2 max-w-[85%] ${msg.type === 'sent' ? 'self-end flex-row-reverse' : ''}`}>
            {msg.type === 'received' && (
              <div className="w-8 h-8 rounded-full bg-cover bg-center shrink-0" style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuBhOfK5Pk-lXdQBjBhqa9sPtGaImtjHSJ5KMs9NroFlr_0Ca30AqAWRAtBS0dLjP_EvMfSzvSkr34ArX3BqvuDkohgRvZ7pE1_MVThBeAtr0QxyHdUtBEnZxf475btY8Z1zU7mbyWoz8BXVy4mvrdIg_HK4F8vD9eZ82qENHm7_62jOI4BMihNN5HdFznZxMOWsqMhIFP3LCWIm33FqzOBuvdVX3amuW04-LEuY5oG5EiNGryLPjLw_HPVR5cjhDDC2PVS6MmWm0cEg")' }}></div>
            )}
            <div className={`flex flex-col gap-1 ${msg.type === 'sent' ? 'items-end' : ''}`}>
              {msg.text && (
                <div className={`${msg.type === 'sent' ? 'bg-[#e6c519] text-slate-900 font-bold' : 'bg-slate-100 text-slate-700'} p-4 rounded-2xl ${msg.type === 'sent' ? 'rounded-br-none' : 'rounded-bl-none'} text-sm leading-relaxed`}>
                  {msg.text}
                </div>
              )}
              {msg.image && (
                <div className="w-full aspect-[4/3] rounded-2xl bg-cover bg-center shadow-sm border border-slate-100" style={{ backgroundImage: `url("${msg.image}")` }}></div>
              )}
              <span className="text-[10px] text-slate-400 ml-1">{msg.time} {msg.type === 'sent' ? '• 已讀' : ''}</span>
            </div>
          </div>
        ))}
      </main>

      <footer className="bg-white border-t border-[#e6c519]/10 px-4 pt-3 pb-10">
        <div className="flex items-center gap-3">
          <div className="flex gap-1">
            <button className="p-2 text-slate-400 hover:text-[#e6c519] transition-colors" onClick={() => alert('功能開發中')}>
              <PlusCircle size={24} />
            </button>
            <button className="p-2 text-slate-400 hover:text-[#e6c519] transition-colors" onClick={() => alert('功能開發中')}>
              <MapPin size={24} />
            </button>
          </div>
          <div className="flex-1 bg-slate-100 rounded-full flex items-center px-5 py-2.5 border border-transparent focus-within:border-[#e6c519]/30 focus-within:bg-white transition-all">
            <input
              className="w-full bg-transparent border-none focus:ring-0 text-sm py-1 placeholder:text-slate-400"
              placeholder="輸入訊息..."
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            />
            <button
              onClick={handleSendMessage}
              className="text-[#e6c519] hover:scale-110 active:scale-95 transition-transform ml-2"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

const AuthView = ({ onLogin }: { onLogin: (user: UserProfile) => void }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isLogin ? '/login' : '/register';
      const body = isLogin ? { email } : { email, name, id: email.split('@')[0], avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100' };

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '認證失敗');

      onLogin(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white px-8 py-20">
      <div className="flex flex-col items-center mb-12">
        <div className="size-20 bg-[#e6c519] rounded-3xl flex items-center justify-center text-white mb-6 shadow-xl shadow-[#e6c519]/20">
          <PawPrint size={40} />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">PawsHome</h1>
        <p className="text-slate-500 mt-2 font-medium">找到您專屬的毛孩家人</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">電子郵件</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 px-5 focus:border-[#e6c519] focus:bg-white transition-all outline-none"
            placeholder="example@mail.com"
          />
        </div>

        {!isLogin && (
          <div className="space-y-1.5 animate-in fade-in slide-in-from-top-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">您的姓名</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 px-5 focus:border-[#e6c519] focus:bg-white transition-all outline-none"
              placeholder="您的稱呼"
            />
          </div>
        )}

        {error && <p className="text-red-500 text-xs font-bold ml-1">{error}</p>}

        <button
          disabled={loading}
          type="submit"
          className="w-full bg-[#e6c519] text-slate-900 font-bold py-4 rounded-2xl shadow-lg shadow-[#e6c519]/20 hover:opacity-90 active:scale-95 transition-all text-lg flex items-center justify-center gap-2"
        >
          {loading ? '處理中...' : (isLogin ? '登入' : '註冊')}
          {!loading && <ChevronRight size={20} />}
        </button>
      </form>

      <div className="mt-8 text-center">
        <button
          onClick={() => setIsLogin(!isLogin)}
          className="text-sm font-bold text-[#e6c519] hover:underline transition-all"
        >
          {isLogin ? '還沒有帳號？現在註冊' : '已有帳號？立即登入'}
        </button>
      </div>
    </div>
  );
};

const ProfileView = ({ user, setView, onLogout, onSelectPet, likedPetIds, onToggleLike, pets, notificationCount, applications }: {
  user: UserProfile,
  setView: (v: View) => void,
  onLogout: () => void,
  onSelectPet: (id: string) => void,
  likedPetIds: string[],
  onToggleLike: (id: string) => void,
  pets: Pet[],
  notificationCount: number,
  applications: Application[]
}) => {
  const [activeTab, setActiveTab] = useState<'favorites' | 'applications' | 'history'>('favorites');
  const likedPets = pets.filter(p => likedPetIds.includes(p.id));
  const ongoingApps = applications.filter(a => a.status === 'pending');
  const finishedApps = applications.filter(a => a.status === 'approved' || a.status === 'rejected');
  const adoptedPets = applications.filter(a => a.status === 'approved').map(a => a.pets).filter(Boolean) as Pet[];

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 pb-24">
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md px-4 py-4 flex items-center justify-between border-b border-slate-100">
        <button
          onClick={() => alert('進入設定頁面')}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-100 transition-colors"
        >
          <Settings size={20} className="text-slate-600" />
        </button>
        <h1 className="text-lg font-bold">個人中心</h1>
        <button
          onClick={() => alert('分享個人主頁！')}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-100 transition-colors"
        >
          <Share2 size={20} className="text-slate-600" />
        </button>
      </header>

      <div className="px-6 pt-8 pb-6 flex flex-col items-center bg-white">
        <div className="relative">
          <div className="w-32 h-32 rounded-full border-4 border-[#e6c519]/20 p-1">
            <img
              className="w-full h-full object-cover rounded-full"
              src={user.avatar_url || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100"}
              alt="Avatar"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="absolute bottom-1 right-1 bg-[#e6c519] text-white p-1.5 rounded-full border-2 border-white flex items-center justify-center">
            <CheckCircle2 size={14} fill="currentColor" />
          </div>
        </div>
        <h2 className="mt-5 text-2xl font-bold tracking-tight">{user.name}</h2>
        <div className="flex items-center gap-1.5 mt-2 bg-[#e6c519]/10 px-4 py-1 rounded-full">
          <CheckCircle2 size={14} className="text-[#e6c519]" />
          <span className="text-[#e6c519] text-[10px] font-bold tracking-widest uppercase">認證領養人</span>
        </div>
        <p className="text-slate-500 text-sm mt-3 font-medium">{user.email}</p>

        <div className="flex gap-2 mt-6">
          {user.role === 'admin' && (
            <button
              onClick={() => setView('admin')}
              className="text-sm font-bold text-[#e6c519] hover:text-[#c4a815] flex items-center gap-1 bg-[#e6c519]/10 px-4 py-2 rounded-xl transition-colors"
            >
              管理後台
            </button>
          )}
          <button
            onClick={onLogout}
            className="text-sm font-bold text-red-500 hover:text-red-600 flex items-center gap-1 bg-red-50 px-4 py-2 rounded-xl transition-colors"
          >
            登出
          </button>
        </div>
      </div>

      <div className="px-6 py-6 grid grid-cols-3 gap-4 bg-white border-b border-slate-100">
        {[
          { label: '我的收藏', value: likedPetIds.length.toString() },
          { label: '領養申請', value: ongoingApps.length.toString(), onClick: () => setActiveTab('applications') },
          { label: '訊息通知', value: notificationCount.toString(), onClick: () => setView('notifications') }
        ].map((stat, i) => (
          <div
            key={i}
            onClick={stat.onClick}
            className={`bg-slate-50 p-4 rounded-2xl flex flex-col items-center justify-center text-center border border-slate-100 transition-all ${stat.onClick ? 'cursor-pointer hover:bg-[#e6c519]/5 active:scale-95' : ''}`}
          >
            <span className="text-xl font-bold text-slate-900">{stat.value}</span>
            <span className="text-[10px] font-bold text-slate-500 tracking-tight mt-1">{stat.label}</span>
          </div>
        ))}
      </div>

      <div className="flex-1 mt-4 bg-white">
        <div className="px-6 border-b border-slate-100 flex gap-8 overflow-x-auto hide-scrollbar">
          <button
            onClick={() => setActiveTab('favorites')}
            className={`pb-4 border-b-2 font-bold text-sm whitespace-nowrap transition-colors ${activeTab === 'favorites' ? 'border-[#e6c519] text-[#e6c519]' : 'border-transparent text-slate-500'}`}
          >
            我的收藏
          </button>
          <button
            onClick={() => setActiveTab('applications')}
            className={`pb-4 border-b-2 font-bold text-sm whitespace-nowrap transition-colors ${activeTab === 'applications' ? 'border-[#e6c519] text-[#e6c519]' : 'border-transparent text-slate-500'}`}
          >
            進行中申請
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`pb-4 border-b-2 font-bold text-sm whitespace-nowrap transition-colors ${activeTab === 'history' ? 'border-[#e6c519] text-[#e6c519]' : 'border-transparent text-slate-500'}`}
          >
            領養紀錄
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'favorites' && (
            <div className="mb-10">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  收藏的寵物
                  <span className="text-xs font-normal text-slate-400">({likedPets.length})</span>
                </h3>
              </div>
              {likedPets.length > 0 ? (
                <div className="grid grid-cols-2 gap-4">
                  {likedPets.map((pet) => (
                    <div key={pet.id} onClick={() => onSelectPet(pet.id)} className="relative group cursor-pointer">
                      <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-slate-100">
                        <img className="w-full h-full object-cover" src={pet.img} alt={pet.name} referrerPolicy="no-referrer" />
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleLike(pet.id);
                        }}
                        className="absolute top-2 right-2 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow-sm"
                      >
                        <Heart size={16} className="text-rose-500 fill-rose-500" />
                      </button>
                      <div className="mt-3">
                        <p className="font-bold text-slate-900 text-sm">{pet.name}</p>
                        <p className="text-[10px] text-slate-500 font-medium">{pet.breed} • {pet.age}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                  <Heart size={48} className="mb-4 opacity-20" />
                  <p className="text-sm font-medium">尚無收藏的寵物</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'applications' && (
            <div className="mb-10">
              <h3 className="text-lg font-bold mb-5">領養進度</h3>
              {ongoingApps.length > 0 ? (
                ongoingApps.map(app => (
                  <div key={app.id} className="bg-[#e6c519]/5 p-5 rounded-3xl border border-[#e6c519]/20 mb-4 transition-all hover:bg-[#e6c519]/10">
                    <div className="flex items-center gap-4 mb-6">
                      <img className="w-14 h-14 rounded-xl object-cover" src={app.pets?.img} alt={app.pets?.name} referrerPolicy="no-referrer" />
                      <div>
                        <h4 className="font-bold text-sm">{app.pets?.name}的領養申請</h4>
                        <p className="text-[10px] text-slate-500 font-medium">系統審核中</p>
                      </div>
                    </div>
                    <div className="relative flex flex-col gap-8 pl-1 ml-2 border-l-2 border-[#e6c519]/30 py-2">
                      <div className="relative flex items-center">
                        <div className="absolute -left-[13px] w-5 h-5 bg-[#e6c519] rounded-full flex items-center justify-center ring-4 ring-white">
                          <Check size={10} className="text-white" />
                        </div>
                        <div className="pl-6">
                          <p className="text-xs font-bold">已提交申請</p>
                          <p className="text-[10px] text-slate-400">{new Date(app.created_at).toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                        </div>
                      </div>
                      <div className="relative flex items-center">
                        <div className="absolute -left-[13px] w-5 h-5 bg-[#e6c519] rounded-full flex items-center justify-center ring-4 ring-white animate-pulse">
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        </div>
                        <div className="pl-6">
                          <p className="text-xs font-bold text-[#e6c519]">收容所審核中</p>
                          <p className="text-[10px] text-slate-400">預計 2-3 個工作天</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                  <PlusCircle size={48} className="mb-4 opacity-20" />
                  <p className="text-sm font-medium">目前尚無進行中的申請</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'history' && (
            <div className="mb-10">
              <h3 className="text-lg font-bold mb-5">領養紀錄</h3>
              {adoptedPets.length > 0 ? (
                <div className="space-y-4">
                  {adoptedPets.map((pet, idx) => (
                    <div key={idx} onClick={() => onSelectPet(pet.id)} className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 cursor-pointer hover:bg-slate-100 transition-colors">
                      <img className="size-16 rounded-xl object-cover" src={pet.img} alt={pet.name} />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-slate-900">{pet.name}</h4>
                          <span className="text-[10px] font-bold text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded uppercase">Success</span>
                        </div>
                        <p className="text-[10px] text-slate-500 mt-0.5">{pet.breed} • 已成為家人</p>
                      </div>
                      <ChevronRight size={16} className="text-slate-300" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                  <PawPrint size={48} className="mb-4 opacity-20" />
                  <p className="text-sm font-medium">尚無領養紀錄</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const AdminDashboardView = ({ setView }: { setView: (v: View) => void }) => {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchApps = async () => {
    try {
      const res = await fetch(`${API_BASE}/applications`);
      const data = await res.json();
      setApps(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApps();
  }, []);

  const handleUpdateStatus = async (id: number, status: string, userId: string, petName: string) => {
    try {
      await fetch(`${API_BASE}/applications/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, userId, petName })
      });
      fetchApps();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 pb-24">
      <header className="sticky top-0 z-20 bg-white px-4 py-4 flex items-center gap-3 border-b border-slate-100">
        <button onClick={() => setView('profile')} className="p-1 hover:bg-slate-100 rounded-full transition-colors">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-lg font-bold">管理申請審核</h1>
      </header>

      <main className="p-4 space-y-4">
        {loading ? (
          <div className="py-20 text-center text-slate-400">載入中...</div>
        ) : apps.length === 0 ? (
          <div className="py-20 text-center text-slate-400">目前尚無申請</div>
        ) : (
          apps.map(app => (
            <div key={app.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-4">
              <div className="flex items-center gap-3">
                <div className="size-12 rounded-xl overflow-hidden bg-slate-100">
                  <img src={app.pets?.img} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">{app.pets?.name} 的領養申請</h4>
                  <p className="text-[10px] text-slate-500 font-medium">申請人: {app.users?.name} ({app.users?.email})</p>
                </div>
                <div className={`ml-auto px-2 py-0.5 rounded text-[10px] font-bold uppercase ${app.status === 'pending' ? 'bg-amber-100 text-amber-600' :
                  app.status === 'approved' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'
                  }`}>
                  {app.status === 'pending' ? '待審核' : app.status === 'approved' ? '已通過' : '已拒絕'}
                </div>
              </div>

              {app.status === 'pending' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleUpdateStatus(app.id, 'approved', app.user_id, app.pets?.name || '')}
                    className="flex-1 py-2 bg-emerald-500 text-white text-xs font-bold rounded-xl hover:bg-emerald-600 transition-colors"
                  >
                    批准
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(app.id, 'rejected', app.user_id, app.pets?.name || '')}
                    className="flex-1 py-2 bg-red-500 text-white text-xs font-bold rounded-xl hover:bg-red-600 transition-colors"
                  >
                    拒絕
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </main>
    </div>
  );
};

const NotificationsView = ({ user, setView }: { user: UserProfile, setView: (v: View) => void }) => {
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifs = async () => {
    try {
      const res = await fetch(`${API_BASE}/notifications/${user.id}`);
      const data = await res.json();
      setNotifs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifs();
  }, []);

  const markAsRead = async (id: number) => {
    try {
      await fetch(`${API_BASE}/notifications/${id}/read`, { method: 'PUT' });
      setNotifs(notifs.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 pb-24">
      <header className="sticky top-0 z-20 bg-white px-4 py-4 flex items-center gap-3 border-b border-slate-100">
        <button onClick={() => setView('home')} className="p-1 hover:bg-slate-100 rounded-full transition-colors">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-lg font-bold">通知中心</h1>
      </header>

      <main className="p-4 space-y-3">
        {loading ? (
          <div className="py-20 text-center text-slate-400">載入中...</div>
        ) : notifs.length === 0 ? (
          <div className="py-20 text-center text-slate-400">目前尚無通知</div>
        ) : (
          notifs.map(n => (
            <div
              key={n.id}
              onClick={() => !n.is_read && markAsRead(n.id)}
              className={`bg-white p-4 rounded-2xl shadow-sm border border-slate-100 relative ${!n.is_read ? 'border-l-4 border-l-[#e6c519]' : ''}`}
            >
              <h4 className="font-bold text-sm text-slate-900">{n.title}</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{n.message}</p>
              <p className="text-[10px] text-slate-300 mt-2">{new Date(n.created_at).toLocaleString()}</p>
              {!n.is_read && <div className="absolute top-4 right-4 size-2 bg-[#e6c519] rounded-full"></div>}
            </div>
          ))
        )}
      </main>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [view, setView] = useState<View>('home');
  const [user, setUser] = useState<UserProfile | null>(getInitialUser());
  const [selectedPetId, setSelectedPetId] = useState<string>('luna');
  const [showSuccess, setShowSuccess] = useState(false);
  const [likedPetIds, setLikedPetIds] = useState<string[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [userApplications, setUserApplications] = useState<Application[]>([]);

  // Fetch data from backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        const fetchLikes = user ? fetch(`${API_BASE}/likes/${user.id}`).then(res => res.json()) : Promise.resolve([]);
        const fetchNotifs = user ? fetch(`${API_BASE}/notifications/${user.id}`).then(res => res.json()) : Promise.resolve([]);
        const fetchApps = user ? fetch(`${API_BASE}/applications/user/${user.id}`).then(res => res.json()) : Promise.resolve([]);

        const [petsRes, likesData, notifsData, appsData] = await Promise.all([
          fetch(`${API_BASE}/pets`),
          fetchLikes,
          fetchNotifs,
          fetchApps
        ]);

        const petsData = await petsRes.json();

        setPets(petsData);
        setLikedPetIds(likesData);
        setNotifications(notifsData || []);
        setUserApplications(appsData || []);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const handleLogin = (newUser: UserProfile) => {
    setUser(newUser);
    localStorage.setItem('pawshome_user', JSON.stringify(newUser));
    setView('home');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('pawshome_user');
    setLikedPetIds([]);
    setView('home');
  };

  const selectedPet = pets.find(p => p.id === selectedPetId) || pets[0] || null;

  const handleSelectPet = (id: string) => {
    setSelectedPetId(id);
    setView('details');
  };

  const refreshApplications = async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE}/applications/user/${user.id}`);
      const data = await res.json();
      setUserApplications(data);
    } catch (err) {
      console.error(err);
    }
  };

  const toggleLike = async (id: string) => {
    if (!user) {
      alert('請先登入後再點讚喔！');
      setView('profile');
      return;
    }
    // Optimistic update
    setLikedPetIds(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );

    try {
      await fetch(`${API_BASE}/likes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, petId: id })
      });
    } catch (err) {
      console.error('Error toggling like:', err);
    }
  };

  const handleFormSubmit = async () => {
    if (!user) {
      alert('請先登入後再提交申請！');
      setView('profile');
      return;
    }
    try {
      await fetch(`${API_BASE}/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, petId: selectedPetId })
      });
      setShowSuccess(true);
    } catch (err) {
      console.error('Error submitting application:', err);
      setShowSuccess(true);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#e6c519] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">載入中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center font-sans">
      <div className="w-full max-w-[430px] bg-white shadow-2xl relative overflow-hidden">
        <AnimatePresence mode="wait">
          {showSuccess ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center p-8 text-center"
            >
              <div className="size-24 bg-[#e6c519] rounded-full flex items-center justify-center text-white mb-6 shadow-lg shadow-[#e6c519]/20">
                <Check size={48} strokeWidth={3} />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">申請已提交！</h2>
              <p className="text-slate-500 mb-8 leading-relaxed">
                收容所將在 2-3 個工作天內審核您的申請。您可以在個人中心查看進度。
              </p>
              <button
                onClick={() => {
                  setShowSuccess(false);
                  setView('profile');
                }}
                className="w-full py-4 bg-[#e6c519] text-slate-900 font-bold rounded-2xl shadow-lg shadow-[#e6c519]/20"
              >
                查看申請進度
              </button>
            </motion.div>
          ) : (
            <motion.div
              key={view}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="min-h-screen"
            >
              {view === 'home' && <HomeView setView={setView} onSelectPet={handleSelectPet} likedPetIds={likedPetIds} onToggleLike={toggleLike} pets={pets} />}
              {view === 'details' && selectedPet && <DetailsView setView={setView} pet={selectedPet} likedPetIds={likedPetIds} onToggleLike={toggleLike} />}
              {view === 'form' && <FormView setView={setView} onSubmit={async () => {
                await handleFormSubmit();
                await refreshApplications();
              }} />}
              {view === 'chat' && selectedPet && <ChatView setView={setView} pet={selectedPet} />}
              {view === 'admin' && <AdminDashboardView setView={setView} />}
              {view === 'notifications' && user && <NotificationsView user={user} setView={setView} />}
              {view === 'profile' && (
                user
                  ? <ProfileView
                    user={user}
                    setView={setView}
                    onLogout={handleLogout}
                    onSelectPet={handleSelectPet}
                    likedPetIds={likedPetIds}
                    onToggleLike={toggleLike}
                    pets={pets}
                    notificationCount={unreadCount}
                    applications={userApplications}
                  />
                  : <AuthView onLogin={handleLogin} />
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navbar only on main views */}
        {['home', 'chat', 'profile'].includes(view) && !showSuccess && (
          <Navbar currentView={view} setView={setView} unreadCount={unreadCount} />
        )}
      </div>
    </div>
  );
}
