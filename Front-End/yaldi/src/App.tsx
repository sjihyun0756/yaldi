import { useState } from 'react';
import FilledButton from './components/common/FilledButton';
import LinedButton from './components/common/LinedButton';
import ToggleButton from './components/common/ToggleButton';
import InputBox from './components/common/InputBox';
import DropDown from './components/common/DropDown';
import ErdHeader from './components/layout/ErdHeader';

function App() {
  const [isToggleOn, setIsToggleOn] = useState(false);

  return (
    <div>
      <ErdHeader />
      <FilledButton label="button" onClick={() => console.log('버튼 클릭!')} />
      <FilledButton
        label="button"
        onClick={() => console.log('버튼 클릭!')}
        disabled={true}
      />
      <br />
      <LinedButton label="button" onClick={() => console.log('버튼 클릭!')} />
      <LinedButton
        label="button"
        onClick={() => console.log('버튼 클릭!')}
        disabled={true}
      />
      <br />
      <ToggleButton
        isOn={isToggleOn}
        onToggle={() => setIsToggleOn(!isToggleOn)}
      />
      <br />
      <InputBox placeholder="검색어를 입력하세요" />
      <br />
      <InputBox
        placeholder="작은 InputBox"
        size="px-[20px] py-[10px] w-[200px]"
      />
      <br />
      <InputBox
        placeholder="중간 InputBox"
        size="px-[20px] py-[10px] w-[300px]"
      />
      <br />
      <InputBox
        placeholder="큰 InputBox"
        size="px-[20px] py-[10px] w-[400px]"
      />
      <br />
      <InputBox
        placeholder="더 큰 InputBox"
        size="px-[20px] py-[10px] w-[500px]"
      />
      <br />
      <DropDown
        options={[
          { value: '1', label: '연지윤' },
          { value: '2', label: '김은비' },
          { value: '3', label: '김서원' },
          { value: '4', label: '황지현' },
          { value: '5', label: '최경민' },
          { value: '6', label: '김동하' },
        ]}
      />
    </div>
  );
}

export default App;
