import dayjs from "dayjs";

export const formatDate = (date: string | Date): string => {
  return dayjs(date).format("MMM DD, YYYY");
};

export const formatDateTime = (date: string | Date): string => {
  return dayjs(date).format("MMM DD, YYYY h:mm A");
};

export const formatDateInput = (date: string | Date): string => {
  return dayjs(date).format("YYYY-MM-DD");
};
