import './App.css';
import FilledButton from './components/common/FilledButton';
import LinedButton from './components/common/LinedButton';

function App() {
  return (
    <div style={{ padding: '20px' }}>
      <h1>Hello World!</h1>
      <FilledButton label="button" onClick={() => console.log('버튼 클릭!')} />
      <LinedButton label="button" onClick={() => console.log('버튼 클릭!')} />
    </div>
  );
}

export default App;
