export const convertTo12HourFormat = (timeString) => {
    // Split the time string into components
  let [hours, minutes] = timeString.split(':');

  // Convert hours and minutes to numbers
  hours = parseInt(hours, 10);
  minutes = parseInt(minutes, 10);

  // Determine AM/PM
  const ampm = hours >= 12 ? 'PM' : 'AM';

  // Convert hours to 12-hour format
  hours = hours % 12 || 12; // 0 => 12

  // Format the time components with leading zeros
  const formattedTime = `${hours.toString().padStart(2, '0')}:${minutes
    .toString()
    .padStart(2, '0')} ${ampm}`;

  return formattedTime;
  };