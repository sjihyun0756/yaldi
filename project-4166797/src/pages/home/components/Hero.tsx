
import { useState, useEffect } from 'react';

interface HeroProps {
  scrollY: number;
}

export default function Hero({ scrollY }: HeroProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-blue-50 via-white to-blue-50">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div 
          className="absolute w-96 h-96 bg-blue-200/30 rounded-full blur-3xl -top-48 -left-48 animate-pulse"
          style={{ transform: `translateY(${scrollY * 0.3}px)` }}
        />
        <div 
          className="absolute w-96 h-96 bg-cyan-200/30 rounded-full blur-3xl -bottom-48 -right-48 animate-pulse"
          style={{ transform: `translateY(${scrollY * 0.2}px)`, animationDelay: '1s' }}
        />
      </div>

      {/* Floating ERD Elements */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute w-16 h-16 border-2 border-blue-300/40 rounded-lg animate-float"
            style={{
              left: `${15 + i * 15}%`,
              top: `${20 + (i % 3) * 25}%`,
              animationDelay: `${i * 0.5}s`,
              animationDuration: `${4 + i * 0.5}s`,
            }}
          >
            <div className="w-full h-2 bg-blue-300/40 rounded-t-lg" />
          </div>
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-20 text-center">
        <div className={`transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          {/* Logo */}
          <div className="mb-8 inline-block">
            <h1 className="text-5xl font-bold text-blue-600" style={{ fontFamily: '"Pacifico", serif' }}>
              YALDI
            </h1>
          </div>

          {/* Main Heading */}
          <h2 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight">
            AI가 먼저 그려주는<br />
            <span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
              데이터 모델.
            </span><br />
            팀은 협업하며 완성합니다.
          </h2>

          {/* Subheading */}
          <p className="text-xl md:text-2xl text-gray-600 mb-4 max-w-4xl mx-auto leading-relaxed">
            <strong className="text-gray-800">AI 자동 생성 · 실시간 협업 · 버전 관리까지</strong>
          </p>
          <p className="text-lg md:text-xl text-gray-500 mb-12 max-w-3xl mx-auto">
            데이터 모델링의 모든 흐름을 하나의 플랫폼에서.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
            <button className="group relative px-8 py-4 bg-blue-600 text-white rounded-full font-semibold text-lg hover:bg-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl whitespace-nowrap w-64 flex items-center justify-center cursor-pointer">
              <span>무료로 시작하기</span>
              <i className="ri-arrow-right-line ml-2 group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="px-8 py-4 bg-white text-blue-600 border-2 border-blue-600 rounded-full font-semibold text-lg hover:bg-blue-50 transition-all duration-300 whitespace-nowrap w-64 cursor-pointer">
              데모 보기
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 max-w-3xl mx-auto pt-8 border-t border-gray-200">
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">10초</div>
              <div className="text-sm text-gray-600">ERD 초안 생성</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">실시간</div>
              <div className="text-sm text-gray-600">팀 협업</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">무제한</div>
              <div className="text-sm text-gray-600">버전 관리</div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <i className="ri-arrow-down-line text-3xl text-blue-600" />
      </div>
    </section>
  );
}
