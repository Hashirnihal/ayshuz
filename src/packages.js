export const packages = [
  { days: 7, prices: [24999, 27500, 28999, 31500] },
  { days: 10, prices: [31999, 34999, 35999, 39990] },
  { days: 14, prices: [40000, 44999, 43000, 48499] },
  { days: 21, prices: [53999, 58999, 57999, 63999] },
  { days: 28, prices: [73000, 83000, 81999, 90000] },
  { days: 40, prices: [106000, 124000, 123000, 135500] },
];

export const roomTypes = ['1 BHK Non-AC', '1 BHK AC', '2 BHK Non-AC', '2 BHK AC'];
export const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});
