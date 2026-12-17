import styles from './BookingInfo.module.css'

export function BookingInfo() {
  return (
    <div className={styles.info}>
      <strong>Czego się spodziewać?</strong>
      <span>
        Konsultacja trwa ok. 60 minut. Przygotuj dokumenty dotyczące sprawy: umowy, pisma z sądu lub
        od wierzyciela, korespondencję. Przy spotkaniu online możesz przesłać skany po rezerwacji.
      </span>
    </div>
  )
}
