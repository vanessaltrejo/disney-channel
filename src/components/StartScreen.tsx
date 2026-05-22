import React, { useState } from 'react';
import { Wand2 } from 'lucide-react';

interface StartScreenProps {
  onStart: (name: string, color: string) => void;
}

const COLORS = [
  { id: 'pink', value: '#EC4899', label: 'Pink' },
  { id: 'green', value: '#22C55E', label: 'Green' },
  { id: 'blue', value: '#3B82F6', label: 'Blue' },
  { id: 'purple', value: '#A855F7', label: 'Purple' },
  { id: 'yellow', value: '#EAB308', label: 'Yellow' }
];

export function StartScreen({ onStart }: StartScreenProps) {
  const [name, setName] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLORS[0].value);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Submit clicked", name, selectedColor);
    if (!name.trim()) {
      alert("Por favor, escribe tu nombre para empezar la magia ✨");
      return;
    }
    onStart(name.trim(), selectedColor);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-800/50 backdrop-blur-xl rounded-3xl p-8 border border-slate-700 shadow-2xl relative overflow-hidden z-50">
        {/* Decorative background glow */}
        <div 
          className="absolute -top-32 -left-32 w-64 h-64 rounded-full opacity-20 blur-3xl pointer-events-none transition-colors duration-500"
          style={{ backgroundColor: selectedColor }}
        />
        
        <div className="relative z-10 text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-700/50 mb-4 ring-1 ring-slate-600">
            <Wand2 className="w-8 h-8" style={{ color: selectedColor }} />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Create Your Intro</h1>
          <p className="text-slate-400">Step into the spotlight and draw your magic.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 relative z-20 pointer-events-auto">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-2">
              What's your name?
            </label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Selena"
              className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:border-transparent text-white placeholder-slate-500 transition-all"
              style={{ '--tw-ring-color': selectedColor } as React.CSSProperties}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">
              Choose your magic color
            </label>
            <div className="flex justify-between gap-2">
              {COLORS.map((color) => (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => {
                    console.log("Color selected:", color.value);
                    setSelectedColor(color.value);
                  }}
                  className={`w-12 h-12 rounded-full transition-all transform hover:scale-110 ${
                    selectedColor === color.value 
                      ? 'ring-4 ring-offset-2 ring-offset-slate-800 scale-110 shadow-lg' 
                      : 'opacity-70 hover:opacity-100 ring-1 ring-white/10'
                  }`}
                  style={{ 
                    backgroundColor: color.value,
                    boxShadow: selectedColor === color.value ? `0 0 20px ${color.value}80` : 'none',
                    '--tw-ring-color': color.value 
                  } as React.CSSProperties}
                  aria-label={`Select ${color.label} color`}
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-4 px-6 rounded-xl text-white font-bold text-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 group cursor-pointer"
            style={{ 
              backgroundColor: selectedColor,
              boxShadow: `0 4px 20px ${selectedColor}60`
            }}
          >
            Start Magic
            <Wand2 className="w-5 h-5 group-hover:animate-spin" />
          </button>
        </form>
      </div>
    </div>
  );
}
