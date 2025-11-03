import React, { useEffect } from 'react';

// 모든 표준 HTML div 속성을 상속받도록 정의
interface ProjectCardProps extends React.ComponentPropsWithoutRef<'div'> {
  name: string;
  imageUrl?: string;
  updatedAt: string;

  onCardClick: () => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({
  name,
  imageUrl,
  updatedAt,
  onCardClick, // 추가된 Prop
  className,   // 기존 className을 받아 루트 요소에 적용
  ...rest
}) => {

  useEffect(() => {
  }, []);


  return (
    // 1. 루트 요소를 클릭 가능하게 만듦 (onCardClick, cursor-pointer, role="button")
    <div
      className={`w-72 rounded-[10px] border border-my-border inline-flex flex-col justify-start items-center overflow-hidden cursor-pointer transition-shadow hover:shadow-lg ${className}`}
      onClick={onCardClick}
      role="button"
      tabIndex={0} // 키보드 접근성 활성화
      onKeyDown={(e) => { // 엔터/스페이스 키로도 클릭 가능하게 설정
        if (e.key === 'Enter' || e.key === ' ') {
          onCardClick();
        }
      }}
      {...rest}
    >

      {/* 2. 프로젝트 대표 이미지 */}
      {/* 이미지 컨테이너: h-52 고정 높이 */}
      <div className="self-stretch h-52 flex flex-col justify-center items-center overflow-hidden">
        {/* 3. 이미지 사이즈 조정 및 플레이스홀더 적용 */}
        {/* 부모 컨테이너(h-52)에 맞게 cover/contain을 사용하고 크기를 조정했습니다. */}
        <img
          // 💡 object-cover: 컨테이너에 맞게 이미지를 자르지 않고 채움 (대부분의 썸네일 카드에 적합)
          className="w-full h-full object-cover"
          src={imageUrl ? imageUrl : "https://placehold.co/500x320/E5E7EB/6B7280?text=No+Image"}
          alt={`${name} 이미지`}
        />
      </div>

      {/* 프로젝트 정보 */}
      <div className="self-stretch px-4 py-3 border-t border-my-border flex flex-col justify-start items-start gap-2">

        {/* 제목 */}
        <div className="self-stretch h-6">
          <div className="text-my-black text-xl font-semibold overflow-hidden whitespace-nowrap text-ellipsis" title={name}>
            {/* 4. 불필요한 relative 제거 및 폰트 클래스 간소화 */}
            {name}
          </div>
        </div>

        {/* 프로젝트 마지막 수정일시 */}
        <div className="self-stretch flex justify-between items-center text-sm text-gray-500">
          <div className="font-normal">마지막 수정</div>
          <div className="font-medium">{updatedAt}</div>
        </div>
      </div>

    </div>
  );
};


export default ProjectCard;