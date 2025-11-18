
export default function ForTeams() {
  const teamFeatures = [
    {
      icon: 'ri-cursor-line',
      title: '실시간 동시 편집',
      description: '팀원들의 커서를 실시간으로 확인하며 함께 작업하세요'
    },
    {
      icon: 'ri-notification-3-line',
      title: '알림 & 권한 관리',
      description: 'SSE 기반 실시간 알림과 세밀한 권한 설정으로 안전한 협업'
    },
    {
      icon: 'ri-folder-shared-line',
      title: '프로젝트/버전 단위 협업',
      description: '프로젝트와 버전별로 체계적인 협업 워크플로우 구성'
    },
    {
      icon: 'ri-user-add-line',
      title: '초대/공유/리뷰',
      description: '간편한 팀원 초대와 공유, 리뷰 프로세스로 효율적인 협업'
    }
  ];

  return (
    <section className="py-24 bg-gradient-to-br from-blue-600 to-cyan-500 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 bg-white rounded-full animate-float"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${5 + Math.random() * 5}s`
              }}
            />
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            팀을 위한 설계 플랫폼
          </h2>
          <p className="text-xl text-blue-100 max-w-3xl mx-auto">
            혼자가 아닌 함께, 더 나은 데이터 모델을 만들어가세요
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {teamFeatures.map((feature, index) => (
            <div
              key={index}
              className="group bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300 hover:scale-105 cursor-pointer"
            >
              <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <i className={`${feature.icon} text-2xl text-blue-600`} />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">
                {feature.title}
              </h3>
              <p className="text-blue-100 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* Collaboration Visualization */}
        <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20">
          <div className="grid md:grid-cols-3 gap-8 items-center">
            <div className="text-center">
              <div className="flex justify-center mb-4 -space-x-4">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="w-12 h-12 bg-gradient-to-br from-blue-400 to-cyan-300 rounded-full border-4 border-white flex items-center justify-center animate-pulse"
                    style={{ animationDelay: `${i * 0.2}s` }}
                  >
                    <i className="ri-user-line text-white" />
                  </div>
                ))}
              </div>
              <p className="text-white font-semibold">동시 접속 팀원</p>
            </div>

            <div className="text-center">
              <div className="text-5xl font-bold text-white mb-2">
                <span className="animate-pulse">∞</span>
              </div>
              <p className="text-blue-100">무제한 협업 세션</p>
            </div>

            <div className="text-center">
              <div className="flex justify-center gap-2 mb-4">
                <i className="ri-lock-line text-3xl text-white animate-bounce" />
                <i className="ri-shield-check-line text-3xl text-white animate-bounce" style={{ animationDelay: '0.2s' }} />
              </div>
              <p className="text-white font-semibold">안전한 권한 관리</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
