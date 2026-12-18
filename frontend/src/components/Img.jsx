// Image avec image de secours si le lien est cassé
export default function Img({ src, alt, ...props }) {
  return (
    <img
      src={src}
      alt={alt}
      onError={e => {
        e.currentTarget.onerror = null;
        e.currentTarget.src = 'https://placehold.co/800x500/f8bbd0/7b1f4b?text=' + encodeURIComponent(alt || 'Fleurs');
      }}
      {...props}
    />
  );
}
