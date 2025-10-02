'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'

const gifUrls = [
  'https://media2.giphy.com/media/J85NUWjHxSVDDxkAN1/giphy.gif',
  'https://media3.giphy.com/media/irCV7Zb441xE1SmuF1/giphy.gif',
  'https://media4.giphy.com/media/ah5rJYRj7K9MocImcA/giphy.gif',
  'https://media2.giphy.com/media/OD4KKWIq58egEZFth7/giphy.gif',
  'https://media3.giphy.com/media/LLHkw7UnvY3Kw/giphy.gif',
  'https://media2.giphy.com/media/U8iqxbJqz971NnGdkm/giphy.gif',
  'https://media3.giphy.com/media/PCvkgunX9ZbEEyfTQH/giphy.gif',
  'https://media2.giphy.com/media/8QbwUh40Hl96yMgvOx/giphy.gif',
  'https://media2.giphy.com/media/fUQ4rhUZJYiQsas6WD/giphy.gif',
  'https://media2.giphy.com/media/JCzwfsw64OslejA7Z6/giphy.gif',
  'https://media1.giphy.com/media/3oEduSI5ldDop18daM/giphy.gif',
  'https://media4.giphy.com/media/sT1K7rkPJOwh2/giphy.gif',
  'https://media1.giphy.com/media/KmuIMTWsFqscu4CGEE/giphy.gif',
  'https://media4.giphy.com/media/QxSSrQxSKaFECD7ywx/giphy.gif',
  'https://media1.giphy.com/media/c0pnIZvNtTMV5vGRvp/giphy.gif',
  'https://media2.giphy.com/media/BDQmMy3ZM8sgRNFkhe/giphy.gif',
  'https://media4.giphy.com/media/l41JWw65TcBGjPpRK/giphy.gif',
  'https://media3.giphy.com/media/3ndAvMC5LFPNMCzq7m/giphy.gif',
  'https://media2.giphy.com/media/JucApR3kaFe1RlTgl8/giphy.gif',
  'https://media4.giphy.com/media/3ohzdMk3uz9WSpdTvW/giphy.gif',
  'https://media2.giphy.com/media/argm0JehakB2X64NgW/giphy.gif',
  'https://media3.giphy.com/media/SwIMZUJE3ZPpHAfTC4/giphy.gif',
  'https://media4.giphy.com/media/5inFx4iT04gsBlKipQ/giphy.gif',
  'https://media3.giphy.com/media/Qwr5H54ZhhpLjYzpvG/giphy.gif',
  'https://media3.giphy.com/media/xTiN0CNHgoRf1Ha7CM/giphy.gif',
  'https://media4.giphy.com/media/XtydbjSSwkC7K2zBTH/giphy.gif',
  'https://media0.giphy.com/media/ZcnwOpPTw9Ucw/giphy.gif',
  'https://media2.giphy.com/media/RB46T9ysjzDEs/giphy.gif',
  'https://media3.giphy.com/media/3NtY188QaxDdC/giphy.gif',
  'https://media4.giphy.com/media/l3vRkXqTjVuVMFOvu/giphy.gif',
  'https://media3.giphy.com/media/er9VRyxjx0Thm/giphy.gif',
  'https://media0.giphy.com/media/l1KVaj5UcbHwrBMqI/giphy.gif',
  'https://media3.giphy.com/media/hrxS71gmtbaM0/giphy.gif',
  'https://media1.giphy.com/media/6WFScxN6fi95z3YVQD/giphy.gif',
  'https://media4.giphy.com/media/humYarCp4rAuybG4kH/giphy.gif',
  'https://media2.giphy.com/media/l3q2wJsC23ikJg9xe/giphy.gif',
  'https://media2.giphy.com/media/lP4jmO461gq9uLzzYc/giphy.gif',
  'https://media1.giphy.com/media/VIKa3CjZDCoymNcBY5/giphy.gif',
  'https://media3.giphy.com/media/OfkGZ5H2H3f8Y/giphy.gif',
  'https://media3.giphy.com/media/eHKxf2LKJ7TSGK6bzc/giphy.gif',
  'https://media1.giphy.com/media/LPU3Ahx6wGsRCDVgV0/giphy.gif',
  'https://media1.giphy.com/media/pynZagVcYxVUk/giphy.gif',
  'https://media2.giphy.com/media/IxpyAPXJhB5NMSTlPe/giphy.gif',
  'https://media1.giphy.com/media/Tr4KG9Ihadr2qpQDKN/giphy.gif',
  'https://media2.giphy.com/media/XGijTnUuPfZyrfVEMs/giphy.gif',
  'https://media3.giphy.com/media/MUHNdrm3vk7MoyUsCO/giphy.gif',
  'https://media4.giphy.com/media/igbomc6YEwCS566BJO/giphy.gif',
  'https://media3.giphy.com/media/gKIyqq4JESg4p3RW8V/giphy.gif',
  'https://media1.giphy.com/media/ieJXRlUHIGnkVWqhIh/giphy.gif',
  'https://media4.giphy.com/media/axu6dFuca4HKM/giphy.gif'
]

export function GifGridBackground() {
  const [gifs, setGifs] = useState<string[]>([])

  useEffect(() => {
    const generateGifs = () => {
      const cellsNeeded = Math.ceil((window.innerWidth / 150) * (window.innerHeight / 150)) + 10
      const newGifs = Array.from({ length: cellsNeeded }, () => 
        gifUrls[Math.floor(Math.random() * gifUrls.length)]
      )
      setGifs(newGifs)
    }

    generateGifs()

    let resizeTimer: NodeJS.Timeout
    const handleResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(generateGifs, 250)
    }

    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      clearTimeout(resizeTimer)
    }
  }, [])

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      <div className="grid w-full h-full gap-0.5" style={{
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gridAutoRows: '150px'
      }}>
        {gifs.map((gifUrl, index) => (
          <Image
          unoptimized
          width={150}
          height={150}
            key={`${gifUrl}-${index}`}
            src={gifUrl}
            alt=""
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ))}
      </div>
    </div>
  )
}
