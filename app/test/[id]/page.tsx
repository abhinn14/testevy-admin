"use client"
import { useParams } from 'next/navigation'

const Test = () => {
    const id = useParams().id;
  return (
    <div>
      Test ID: {id}
    </div>
  )
}

export default Test
