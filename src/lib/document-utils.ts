// Document utilities for invoices, quotations, receipts, and letterhead

export function numberToWordsKES(amount: number): string {
  if (isNaN(amount) || amount === 0) return "Zero Kenya Shillings Only";

  const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  function convertGroup(n: number): string {
    let str = "";
    if (n >= 100) {
      str += ones[Math.floor(n / 100)] + " Hundred ";
      n %= 100;
    }
    if (n >= 20) {
      str += tens[Math.floor(n / 10)] + (n % 10 !== 0 ? "-" + ones[n % 10] : "") + " ";
    } else if (n > 0) {
      str += ones[n] + " ";
    }
    return str.trim();
  }

  const integerPart = Math.floor(Math.abs(amount));
  const cents = Math.round((Math.abs(amount) - integerPart) * 100);

  if (integerPart === 0 && cents > 0) {
    return `${cents}/100 Cents Only`;
  }

  let words = "";
  const billions = Math.floor(integerPart / 1_000_000_000);
  const millions = Math.floor((integerPart % 1_000_000_000) / 1_000_000);
  const thousands = Math.floor((integerPart % 1_000_000) / 1_000);
  const remainder = integerPart % 1_000;

  if (billions > 0) words += convertGroup(billions) + " Billion ";
  if (millions > 0) words += convertGroup(millions) + " Million ";
  if (thousands > 0) words += convertGroup(thousands) + " Thousand ";
  if (remainder > 0) words += convertGroup(remainder) + " ";

  words = words.trim() + " Kenya Shillings";

  if (cents > 0) {
    words += ` and ${cents}/100 Cents`;
  }

  return words + " Only";
}

export async function toDataUrl(src: string): Promise<string> {
  const blob = await (await fetch(src)).blob();
  return new Promise<string>((res) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.readAsDataURL(blob);
  });
}
