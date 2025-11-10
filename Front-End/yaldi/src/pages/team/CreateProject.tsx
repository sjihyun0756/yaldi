import React, { useState } from 'react';
import ModalSmall from '../../components/common/ModalSmall';
import FilledButton from '../../components/common/FilledButton';
import InputBox from '../../components/common/InputBox';
import type { TeamMember } from '../../types/teams';
import { theme } from '../../styles/theme';



interface modalProps {
  isOpen: boolean;
  userKey: number;
  teamMembers: TeamMember[];
  onClose: () => void;
  onSubmit: () => void;
}

const CreateProject: React.FC<modalProps> = ({
  isOpen,
  userKey,
  teamMembers,
  onClose,
  // onSubmit,
}) => {

  // const [selectedMembers, setSelectedMembers] = useState<TeamMember[]>([]);
  const [name, setName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  // const [aiAssistant, setAiAssistant] = useState<boolean>(false);
  // const [imageUrl, setImageUrl] = useState<string>("");

  return (
    <ModalSmall title="프로젝트 생성" isOpen={isOpen} onClose={onClose}>
      {/* 자식 컴포넌트 */}
      <div className='flex w-full flex-col justify-start gap-2.5 text-my-black'>

        <div className='text-xs'><span className='text-warning'>*</span>은 필수 입력값입니다.</div>

        {/* 인풋 영역 */}
        <div className='flex flex-col w-full justify-normal gap-2.5'>
          <div className='w-full flex flex-col'>
            <label className='text-xl font-semibold pb-2' htmlFor="projectName">
              프로젝트 이름
              <span className='text-warning'>*</span>
            </label>

            <InputBox
              id='projectName'
              size="w-full p-2"
              placeholder='프로젝트의 이름을 입력해주세요.'
              value={name}
              onChange={e => setName(e.target.value)}
              maxLength={25}
              required
            />
            <div className="text-xs text-gray-500">
              {name.length}/25
            </div>

          </div>
          <div className='w-full flex flex-col'>
            <label className='text-xl font-semibold pb-2' htmlFor="projectDescription">
              설명(선택)
            </label>

            <textarea
              id='projectDescription'
              placeholder='프로젝트에 대한 설명을 적어주세요.'
              value={description}
              onChange={e => setDescription(e.target.value)}
              maxLength={1000}
              className={`
                      px-[20px] py-[10px]
                      rounded-[10px]
                      border-2 border-${theme.myBorder}
                      focus:outline-none focus:border-${theme.myBlue}
                      font-pretendard
                    `}
            // required
            />
            {description.length >= 1000 && <div className='text-sm'>* 1000자 이내로 작성해주세요.</div>}
          </div>
          <div className='w-full flex flex-col'>
            <label className='text-xl font-semibold pb-2' htmlFor="selectMembers">
              멤버
              <span className='text-warning'>*</span>
            </label>
            <ul
              className='w-full rounded-[10px]'
              id='selectMembers'
            >
              {teamMembers.map((item) => (
                <button
                  className=''
                  disabled={item.userKey === userKey}
                >
                  {item.nickname}
                </button>
              ))}
            </ul>
          </div>
        </div>


        {/* 제출 버튼 */}
        <div className='flex w-full justify-end'>
          <FilledButton
            label='생성하기'
          />
        </div>
      </div>
    </ModalSmall>
  );
}

export default CreateProject;