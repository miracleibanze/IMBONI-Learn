"use client";



const formatNumber = (value?: string | number) => {
  if (!value) return "";
  const num = String(value).replace(/,/g, "");
  return !isNaN(Number(num)) && num.trim() !== ""
    ? Number(num).toLocaleString("en-US")
    : value.toString();
};

export default formatNumber;


