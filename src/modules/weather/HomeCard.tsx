import { CloudSun } from '../../shared/icons.tsx'
import { useToday } from '../../shared/dates.ts'
import { HomeCard } from '../../shared/HomeCard.tsx'
import { formatNumber } from '../../shared/money.ts'
import { useWeather } from './useWeather.ts'
import { weatherText } from './weather.ts'

const time = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })

export default function WeatherCard() {
  const { place, saved, failed } = useWeather()
  const today = useToday()
  const day = saved?.forecast.days.find((item) => item.day === today)
  return (
    <HomeCard
      to="/clima"
      title={place?.name || 'Clima'}
      icon={CloudSun}
      color="blue"
      value={!place?.name ? 'Escolha a cidade' : saved ? `${formatNumber(saved.forecast.temperature, 0)}°, ${weatherText(saved.forecast.code)}` : failed ? 'Sem conexão' : 'Buscando...'}
    >
      {saved && (failed ? `Última previsão: ${time.format(saved.at)}` : day && `${formatNumber(day.min, 0)}° a ${formatNumber(day.max, 0)}°${day.rain !== null ? `, chuva ${day.rain}%` : ''}`)}
    </HomeCard>
  )
}
