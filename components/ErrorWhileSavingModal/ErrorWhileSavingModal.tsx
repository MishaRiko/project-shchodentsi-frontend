// ЗАГЛУШКА. Замінити на справжню модалку команди
export default function ErrorWhileSavingModal({
  onClose,
}: {
  onClose: () => void;
}) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,.5)',
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <div style={{ background: '#fff', padding: 24, borderRadius: 8 }}>
        <p>Увійдіть, щоб зберегти статтю</p>
        <button onClick={onClose}>Закрити</button>
      </div>
    </div>
  );
}
