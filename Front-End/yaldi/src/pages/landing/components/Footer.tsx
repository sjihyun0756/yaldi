
export default function Footer() {
  const footerLinks = {
    product: [
      { name: '기능', href: '#features' },
      { name: '가격', href: '#pricing' },
      { name: '데모', href: '#demo' },
      { name: '업데이트', href: '#updates' }
    ],
    resources: [
      { name: 'Docs', href: '#docs' },
      { name: 'API', href: '#api' },
      { name: '블로그', href: '#blog' },
      { name: '튜토리얼', href: '#tutorials' }
    ],
    company: [
      { name: '소개', href: '#about' },
      { name: '팀', href: '#team' },
      { name: '채용', href: '#careers' },
      { name: '문의', href: '#contact' }
    ],
    legal: [
      { name: '개인정보처리방침', href: '#privacy' },
      { name: '이용약관', href: '#terms' },
      { name: '보안', href: '#security' }
    ]
  };

  const socialLinks = [
    { icon: 'ri-github-fill', href: '#github', label: 'GitHub' },
    { icon: 'ri-twitter-x-fill', href: '#twitter', label: 'Twitter' },
    { icon: 'ri-linkedin-fill', href: '#linkedin', label: 'LinkedIn' },
    { icon: 'ri-youtube-fill', href: '#youtube', label: 'YouTube' }
  ];

  return (
    <footer className="bg-gradient-to-br from-gray-900 to-gray-800 text-white">
      <div className="max-w-7xl mx-auto px-6 py-16">
        {/* Main Footer Content */}
        <div className="grid md:grid-cols-2 lg:grid-cols-6 gap-8 mb-12">
          {/* Brand Section */}
          <div className="lg:col-span-2">
            <h3 className="text-3xl font-bold mb-4" style={{ fontFamily: '"Pacifico", serif' }}>
              YALDI
            </h3>
            <p className="text-gray-400 mb-6 leading-relaxed">
              AI가 먼저 그려주는 데이터 모델.<br />
              팀은 협업하며 완성합니다.
            </p>
            <div className="flex gap-3">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.href}
                  aria-label={social.label}
                  className="w-10 h-10 bg-white/10 hover:bg-blue-600 rounded-lg flex items-center justify-center transition-all duration-300 hover:scale-110 cursor-pointer"
                >
                  <i className={`${social.icon} text-lg`} />
                </a>
              ))}
            </div>
          </div>

          {/* Links Sections */}
          <div>
            <h4 className="font-bold text-lg mb-4">제품</h4>
            <ul className="space-y-2">
              {footerLinks.product.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-gray-400 hover:text-blue-400 transition-colors duration-300 cursor-pointer"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-4">리소스</h4>
            <ul className="space-y-2">
              {footerLinks.resources.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-gray-400 hover:text-blue-400 transition-colors duration-300 cursor-pointer"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-4">회사</h4>
            <ul className="space-y-2">
              {footerLinks.company.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-gray-400 hover:text-blue-400 transition-colors duration-300 cursor-pointer"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-4">법적 고지</h4>
            <ul className="space-y-2">
              {footerLinks.legal.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-gray-400 hover:text-blue-400 transition-colors duration-300 cursor-pointer"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Newsletter Section */}
        <div className="border-t border-gray-700 pt-8 mb-8">
          <div className="max-w-md">
            <h4 className="font-bold text-lg mb-3">뉴스레터 구독</h4>
            <p className="text-gray-400 mb-4">최신 업데이트와 팁을 받아보세요</p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="이메일 주소"
                className="flex-1 px-4 py-3 bg-white/10 border border-gray-600 rounded-lg focus:outline-none focus:border-blue-500 text-white placeholder-gray-500 text-sm"
              />
              <button className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition-colors duration-300 whitespace-nowrap cursor-pointer">
                구독하기
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-400 text-sm">
            © 2024 YALDI. All rights reserved.
          </p>
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Made with</span>
            <i className="ri-heart-fill text-red-500 animate-pulse" />
            <span className="text-gray-400 text-sm">for developers</span>
          </div>
          <a
            href="https://readdy.ai/?origin=logo"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 hover:text-blue-400 text-sm transition-colors duration-300 cursor-pointer"
          >
            Powered by Readdy
          </a>
        </div>
      </div>
    </footer>
  );
}
