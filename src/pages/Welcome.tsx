import { Button } from '@/components/ui/button';
import { Music, Sparkles, Camera, History } from 'lucide-react';
import { Link } from 'react-router-dom';

const Welcome = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-gradient-to-br from-primary/20 via-background to-accent/20">
      <div className="text-center space-y-8 max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* Logo/Brand */}
        <div className="space-y-4">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-primary to-accent p-1 mb-4">
            <div className="w-full h-full rounded-full bg-background flex items-center justify-center">
              <Music className="w-12 h-12 text-primary" />
            </div>
          </div>
          
          <h1 className="text-7xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-pulse">
            FaceBeat
          </h1>
          
          <p className="text-2xl text-muted-foreground font-light">
            Your emotions, your music
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-12">
          <div className="glass p-6 rounded-xl space-y-2">
            <Camera className="w-8 h-8 text-primary mx-auto" />
            <h3 className="font-semibold">Face Detection</h3>
            <p className="text-sm text-muted-foreground">Real-time emotion recognition</p>
          </div>
          
          <div className="glass p-6 rounded-xl space-y-2">
            <Music className="w-8 h-8 text-accent mx-auto" />
            <h3 className="font-semibold">Smart Playlists</h3>
            <p className="text-sm text-muted-foreground">Music matching your mood</p>
          </div>
          
          <div className="glass p-6 rounded-xl space-y-2">
            <Sparkles className="w-8 h-8 text-primary mx-auto" />
            <h3 className="font-semibold">Multi-Language</h3>
            <p className="text-sm text-muted-foreground">Songs in your language</p>
          </div>
        </div>

        {/* CTA */}
        <div className="pt-8 space-y-4">
          <Link to="/home">
            <Button size="lg" className="gap-2 text-lg px-12 py-7">
              Get Started
              <Music className="w-6 h-6" />
            </Button>
          </Link>
          
          <div className="text-sm text-muted-foreground">
            <Link to="/history" className="inline-flex items-center gap-2 hover:text-primary transition-colors">
              <History className="w-4 h-4" />
              View History
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Welcome;
