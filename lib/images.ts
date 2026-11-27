// Asks Cloudinary for a resized, auto-format copy to save bandwidth credits.
export const sized = (url: string, width: number) =>
  url.replace("/upload/", `/upload/f_auto,q_auto,c_limit,w_${width}/`);

export const videoPoster = (url: string) =>
  url.replace("/upload/", "/upload/so_0,c_limit,w_800,q_auto/").replace(/\.\w+$/, ".jpg");
