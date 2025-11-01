export const checkBookingTime = (bookingData) => {
  const currentDateTime = new Date(); // Get current date and time

  // Extract the createdAt time (booking created time)
  const createdAt = new Date(bookingData.createdAt); 

  // Extract the slot time (start and end times)
  const [startTime, endTime] = bookingData.slot.split(' - '); 

  // Convert the slot start time to a Date object for comparison
  const [slotStartHours, slotStartMinutes] = startTime.split(':');
  const [slotStartMinutePart, slotStartPeriod] = slotStartMinutes.split(' '); // Split minutes and period

  // Convert the slot end time to a Date object for comparison
  const [slotEndHours, slotEndMinutes] = endTime.split(':');
  const [slotEndMinutePart, slotEndPeriod] = slotEndMinutes.split(' '); // Split minutes and period

  // Use the same date as the createdAt date, but set the time to the slot start time
  const slotStartDate = new Date(createdAt);
  slotStartDate.setHours(parseInt(slotStartHours) % 12 + (slotStartPeriod === 'PM' ? 12 : 0), parseInt(slotStartMinutePart)); // Set start time correctly

  // Use the same date as the createdAt date, but set the time to the slot end time
  const slotEndDate = new Date(createdAt);
  slotEndDate.setHours(parseInt(slotEndHours) % 12 + (slotEndPeriod === 'PM' ? 12 : 0), parseInt(slotEndMinutePart)); // Set end time correctly

  // Calculate the window of time 15 minutes before the slot start time (5:45 PM for a 6:00 PM start)
  const fifteenMinutesBeforeSlot = new Date(slotStartDate.getTime() - 15 * 60 * 1000); 

  // Calculate 15 minutes after the scheduled start time (6:15 PM for a 6:00 PM start)
  const fifteenMinutesAfterSlotStart = new Date(slotStartDate.getTime() + 15 * 60 * 1000); 

  console.log("currentDateTime", currentDateTime);
  console.log("fifteenMinutesBeforeSlot", fifteenMinutesBeforeSlot);
  console.log("slotStartDate", slotStartDate);
  console.log("fifteenMinutesAfterSlotStart", fifteenMinutesAfterSlotStart);

  // Check if the current time is within the allowed window:
  const isWithinTimeFrame = currentDateTime >= fifteenMinutesBeforeSlot && currentDateTime <= fifteenMinutesAfterSlotStart;

  console.log("allow", isWithinTimeFrame);

  // Return the result
  return isWithinTimeFrame;
};
