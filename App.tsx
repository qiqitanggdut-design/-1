import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Experience } from './components/Experience';
import { TreeState } from './types';
import { COLORS } from './constants';
import { Sparkles, Undo2 } from 'lucide-react';

const App: React.FC = () => {
  const [treeState, setTreeState] = useState<TreeState>(TreeState.TREE_SHAPE);

  const toggleState = () => {
    setTreeState((prev) => 
      prev === TreeState.TREE_SHAPE ? TreeState.SCATTERED : TreeState.TREE_SHAPE
    );
  };

  return (
    <div className="w-full h-screen relative bg-black overflow-hidden font-serif">
      {/* Background Gradient */}
      <div 
        className="absolute inset-0 -z-10"
        style={{
          background: `radial-gradient(circle at center, ${COLORS.EMERALD_DEEP} 0%, #000000 100%)`
        }}
      />

      {/* 3D Scene */}
      <div className="absolute inset-0 z-0">
        <Canvas 
          shadows 
          dpr={[1, 2]} 
          gl={{ antialias: false, toneMappingExposure: 1.5 }}
        >
          <Experience state={treeState} />
        </Canvas>
      </div>

      {/* UI Overlay */}
      <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-8 md:p-12 z-10 text-[#F9E29C]">
        
        {/* Header */}
        <header className="flex flex-col items-center md:items-start space-y-2 opacity-90">
          <h1 className="text-2xl md:text-4xl tracking-widest uppercase font-light drop-shadow-[0_0_15px_rgba(212,175,55,0.5)]">
            Merry Christmas,
          </h1>
          <h1 className="text-3xl md:text-5xl tracking-widest uppercase font-bold text-[#D4AF37] drop-shadow-[0_0_20px_rgba(212,175,55,0.8)]">
             Wu Jianchao.
          </h1>
          <div className="h-[1px] w-24 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent mt-2" />
        </header>

        {/* Bottom Section: Controls & Footer */}
        <div className="flex flex-col items-center w-full space-y-8">
          
          {/* Controls */}
          <div className="pointer-events-auto">
            <button
              onClick={toggleState}
              className="group relative px-10 py-4 transition-all duration-500 ease-out hover:scale-105"
            >
              {/* Button Background & Borders */}
              <div className="absolute inset-0 border border-[#D4AF37]/30 bg-[#001a14]/60 backdrop-blur-sm transform skew-x-[-12deg] transition-all group-hover:bg-[#00281f]/80 group-hover:border-[#D4AF37]" />
              <div className="absolute inset-0 border-t border-b border-[#D4AF37]/10 transform skew-x-[-12deg] scale-y-110" />
              
              {/* Content */}
              <div className="relative flex items-center space-x-4">
                {treeState === TreeState.TREE_SHAPE ? (
                  <>
                    <Sparkles className="w-5 h-5 text-[#D4AF37] animate-pulse" />
                    <span className="text-lg tracking-[0.2em] font-light text-white group-hover:text-[#F9E29C]">
                      SCATTER MAGIC
                    </span>
                  </>
                ) : (
                  <>
                    <Undo2 className="w-5 h-5 text-[#D4AF37]" />
                    <span className="text-lg tracking-[0.2em] font-light text-white group-hover:text-[#F9E29C]">
                      ASSEMBLE TREE
                    </span>
                  </>
                )}
              </div>
            </button>
            <div className="mt-3 text-[10px] tracking-widest opacity-40 text-center">
              DRAG TO ORBIT • SCROLL TO ZOOM
            </div>
          </div>

          {/* Footer / Credits */}
          <div className="w-full flex justify-between items-end opacity-50 text-xs tracking-wider">
            <div>2025.12.11</div>
            <div>TANGQIQI</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;