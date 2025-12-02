// import ChatGPTHome from "./ChatGPTHome.jsx";

// export default function App() {
//   return <ChatGPTHome />;
// }


//previous version

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import NavigationBar from './components/NavigationBar';
import About from './pages/About';
import Services from './pages/Services';
import Contact from './pages/Contact';
import ChatGPTHome from './ChatGPTHome'; // 👈 别忘了引入

import AvatarPlayer from './components/AvatarPlayer';

const App = () => {
  return (
    <Router>
      {/* 满屏 + 纵向布局 */}
      <div className="h-[100dvh] flex flex-col">
        <NavigationBar /> {/* 不要给 fixed，若要 fixed 见下方备注 */}

        {/* 可伸缩内容区，必须 min-h-0 */}
        <div className="flex-1 min-h-0">
          <Routes>
            <Route path="/" element={<ChatGPTHome />} />
            <Route path="/about" element={<AvatarPlayer />} />
            <Route path="/services" element={<Services />} />
            <Route path="/contact" element={<Contact />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
};

export default App;
