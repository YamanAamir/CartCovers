import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ExperienceLoadingScreen from './ExperienceLoadingScreen';

export interface LoadingPageProps {
  onCompleteNavigation?: string;
  defaultModel?: string;
}

export const LoadingPage: React.FC<LoadingPageProps> = ({
  onCompleteNavigation,
  defaultModel = 'club-car',
}) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const model = searchParams.get('model') || defaultModel;

  const handleComplete = () => {
    navigate(onCompleteNavigation || `/customize/${model}`);
  };

  return (
    <ExperienceLoadingScreen
      duration={16.5}
      isOverlay={false}
      allowSkip={true}
      onComplete={handleComplete}
    />
  );
};

export default LoadingPage;

