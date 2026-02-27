import { Language } from '@/types/emotion';
import { Card } from '@/components/ui/card';
import { Check } from 'lucide-react';

interface LanguageSelectorProps {
  selectedLanguage: Language | null;
  onSelectLanguage: (language: Language) => void;
}

const languages = [
  { id: 'english' as Language, name: 'English', flag: '🇬🇧' },
  { id: 'tamil' as Language, name: 'தமிழ்', flag: '🇮🇳' },
  { id: 'malayalam' as Language, name: 'മലയാളം', flag: '🇮🇳' }
];

export const LanguageSelector = ({ selectedLanguage, onSelectLanguage }: LanguageSelectorProps) => {
  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-2">Select Your Language</h2>
        <p className="text-muted-foreground">Choose your preferred language for music</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {languages.map((language) => (
          <Card
            key={language.id}
            className={`relative p-8 cursor-pointer transition-all duration-300 hover:scale-105 glass ${
              selectedLanguage === language.id
                ? 'ring-2 ring-primary shadow-lg shadow-primary/20'
                : 'hover:glass-strong'
            }`}
            onClick={() => onSelectLanguage(language.id)}
          >
            {selectedLanguage === language.id && (
              <div className="absolute top-4 right-4">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                  <Check className="w-5 h-5 text-primary-foreground" />
                </div>
              </div>
            )}

            <div className="text-center space-y-4">
              <div className="text-6xl">{language.flag}</div>
              <h3 className="text-2xl font-bold">{language.name}</h3>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
