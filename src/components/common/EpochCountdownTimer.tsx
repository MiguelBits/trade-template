import { useState, useEffect, useCallback } from 'react';

// Wednesday in JavaScript's Date.getDay() (0 = Sunday, 1 = Monday, ..., 6 = Saturday)
const WEDNESDAY = 3;

const getNextEpochEndDate = (now: Date): Date => {
  // Create a new date object for the target epoch end
  const nextEpoch = new Date(now.getTime());
  
  // Get the current day of the week (0-6, 0 = Sunday)
  const currentDay = now.getUTCDay();
  
  // Calculate days until next Wednesday
  let daysToAdd;
  
  if (currentDay === WEDNESDAY) {
    // If today is already Wednesday, we're calculating for next Wednesday
    daysToAdd = 7;
  } else {
    // Calculate days until the upcoming Wednesday
    daysToAdd = (WEDNESDAY - currentDay + 7) % 7;
  }
  
  // Add the days to the date
  nextEpoch.setUTCDate(now.getUTCDate() + daysToAdd);
  
  // Set the time to exactly 00:00:00.000 UTC
  nextEpoch.setUTCHours(0, 0, 0, 0);
  
  return nextEpoch;
};

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const calculateTimeLeft = (targetDate: Date): TimeLeft | null => {
  const difference = targetDate.getTime() - new Date().getTime();
  if (difference <= 0) {
    return null; // Epoch has passed or is current
  }

  const days = Math.floor(difference / (1000 * 60 * 60 * 24));
  const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((difference / 1000 / 60) % 60);
  const seconds = Math.floor((difference / 1000) % 60);

  return { days, hours, minutes, seconds };
};

interface EpochCountdownTimerProps {
  // We might need a way to get the current epoch number in the future
  // currentEpochNumber?: number;
  className?: string;
  layout?: 'default' | 'inline';
  size?: 'default' | 'small';
  targetTimestamp?: number; // Unix timestamp in seconds
  showLabel?: boolean; // New prop to control label visibility
  customLabel?: string; // New prop for custom label text
}

const EpochCountdownTimer: React.FC<EpochCountdownTimerProps> = ({
  className,
  layout = 'default',
  size = 'default',
  targetTimestamp,
  showLabel = true, // Default to true
  customLabel,
}) => {
  // Calculate the target date based on whether targetTimestamp is provided
  const calculateCurrentTargetDate = useCallback(() => {
    if (targetTimestamp) {
      return new Date(targetTimestamp * 1000);
    } else {
      return getNextEpochEndDate(new Date());
    }
  }, [targetTimestamp]);

  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(() => calculateTimeLeft(calculateCurrentTargetDate()));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(calculateCurrentTargetDate()));
    }, 1000);
    return () => clearInterval(timer);
  }, [calculateCurrentTargetDate]); // Effect depends on the stability of calculateCurrentTargetDate

  if (!timeLeft) {
    return (
      <div className={`text-center ${className}`}>
        <div className="text-2xl md:text-3xl font-bold text-white">Processing Epoch Change</div>
        <div className="text-xs text-zinc-400 uppercase tracking-wider">
          New epoch data will be available shortly.
        </div>
      </div>
    );
  }

  const format = (value: number) => value.toString().padStart(2, '0');

  // Base classes
  const timeBaseStyle = "font-bold tabular-nums";
  const labelBaseStyle = "uppercase tracking-wider";

  // Size-dependent classes
  let timeStyle: string;
  let labelStyle: string;
  let timeSeparatorStyle = "mr-1"; // Default separator style

  if (size === 'small') {
    if (layout === 'inline') {
      timeStyle = "text-base text-white";
      labelStyle = "text-xs text-zinc-400";
      // For inline small, seconds might not need mr-1 if it's the last element without days.
    } else { // default layout, small size
      timeStyle = "text-xl text-white"; // Smaller than default 2xl/3xl
      labelStyle = "text-xs text-zinc-400";
    }
  } else { // default size
    if (layout === 'inline') { // default size, inline layout (e.g. if user wants inline but larger)
      timeStyle = "text-xl text-white"; // Or keep it larger: "text-2xl text-white"
      labelStyle = "text-sm text-zinc-400"; // Slightly larger label for larger inline
    } else { // default layout, default size
      timeStyle = "text-2xl md:text-3xl text-white";
      labelStyle = "text-xs text-zinc-400";
    }
  }
  
  if (layout === 'inline' && showLabel) {
    return (
      <div className={`flex items-baseline space-x-1.5 ${className}`}>
        <span className={`${labelBaseStyle} ${labelStyle}`}>{customLabel || 'EPOCH ENDS IN'}</span>
        <span className={`${timeBaseStyle} ${timeStyle}`}>
          {timeLeft.days > 0 && <span className={timeSeparatorStyle}>{timeLeft.days}d</span>}
          <span className={timeSeparatorStyle}>{format(timeLeft.hours)}h</span>
          <span className={timeSeparatorStyle}>{format(timeLeft.minutes)}m</span>
          {/* For inline, show seconds only if no days, and adjust spacing if it's the last item */}
          {timeLeft.days === 0 && <span className={timeLeft.minutes > 0 || timeLeft.hours > 0 ? timeSeparatorStyle.trim() : ""}>{format(timeLeft.seconds)}s</span>}
        </span>
      </div>
    );
  }

  // Default layout (current block display) OR when showLabel is false (only time is shown)
  return (
    <div className={`text-center ${className}`}> {/* Ensure text-center for time when label is hidden */}
      <div className={`${timeBaseStyle} ${timeStyle} ${showLabel ? 'mb-0' : ''}`}> {/* No margin-bottom for time if label is hidden */}
        {timeLeft.days > 0 && <span className={timeSeparatorStyle}>{timeLeft.days}d</span>}
        <span className={timeSeparatorStyle}>{format(timeLeft.hours)}h</span>
        <span className={timeSeparatorStyle}>{format(timeLeft.minutes)}m</span>
        {/* Show seconds only if no days remaining. Ensure no extra space if it's the last element. */}
        {timeLeft.days === 0 && <span className={ (layout === 'inline' && showLabel && (timeLeft.minutes > 0 || timeLeft.hours > 0)) ? timeSeparatorStyle.trim() : ""}>{format(timeLeft.seconds)}s</span>}
      </div>
      {showLabel && ( // Conditionally render label
        <div className={`${labelBaseStyle} ${labelStyle} mt-0.5`}>
          {customLabel || 'EPOCH ENDS IN'}
        </div>
      )}
    </div>
  );
};

export default EpochCountdownTimer; 