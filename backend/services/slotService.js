const Slot = require('../models/Slot');

const generateTimeSlots = (startHour, endHour, duration) => {
  const slots = [];
  let current = startHour * 60;
  const end = endHour * 60;

  while (current + duration <= end) {
    const startH = Math.floor(current / 60).toString().padStart(2, '0');
    const startM = (current % 60).toString().padStart(2, '0');
    const endMin = current + duration;
    const endH = Math.floor(endMin / 60).toString().padStart(2, '0');
    const endM = (endMin % 60).toString().padStart(2, '0');

    slots.push({
      startTime: `${startH}:${startM}`,
      endTime: `${endH}:${endM}`,
    });

    current += duration;
  }
  return slots;
};

const generateSlotsForDoctor = async (doctorId, date, startHour = 9, endHour = 17, duration = 30) => {
  const timeSlots = generateTimeSlots(startHour, endHour, duration);
  const slotDate = new Date(date);
  slotDate.setHours(0, 0, 0, 0);

  const existingSlots = await Slot.find({ doctor: doctorId, date: slotDate });
  const existingTimes = new Set(existingSlots.map((s) => s.startTime));

  const newSlots = timeSlots
    .filter((ts) => !existingTimes.has(ts.startTime))
    .map((ts) => ({
      doctor: doctorId,
      date: slotDate,
      startTime: ts.startTime,
      endTime: ts.endTime,
    }));

  if (newSlots.length > 0) {
    await Slot.insertMany(newSlots);
  }

  return await Slot.find({ doctor: doctorId, date: slotDate }).sort('startTime');
};

module.exports = { generateSlotsForDoctor, generateTimeSlots };
