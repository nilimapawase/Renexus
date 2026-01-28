import React from 'react';
import { Button } from '@renexus/ui';
import { isProduction } from '@renexus/utils';
import type { User } from '@renexus/types';

const App: React.FC = () => {
  const [_user] = React.useState<User | null>(null);
  
  return (
    <div className="container mx-auto px-4 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold">Renexus Platform</h1>
        <p className="text-gray-600">
          Environment: {isProduction ? 'Production' : 'Development'}
        </p>
      </header>
      
      <main>
        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Welcome to Renexus</h2>
          <p className="mb-4">
            This is a demonstration of the Renexus platform&apos;s component library and utility functions.
          </p>
          
          <div className="flex flex-wrap gap-4">
            <Button variant="primary">Primary Button</Button>
            <Button variant="secondary">Secondary Button</Button>
            <Button variant="outline">Outline Button</Button>
            <Button variant="ghost">Ghost Button</Button>
          </div>
        </section>
        
        <section>
          <h2 className="text-2xl font-semibold mb-4">Button Sizes</h2>
          <div className="flex flex-wrap items-center gap-4">
            <Button size="sm">Small Button</Button>
            <Button size="md">Medium Button</Button>
            <Button size="lg">Large Button</Button>
          </div>
        </section>
      </main>
    </div>
  );
};

export default App; 