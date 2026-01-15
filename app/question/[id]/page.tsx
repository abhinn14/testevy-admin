"use client"
import { useParams } from 'next/navigation'

const Question = () => {
    const id = useParams().id;
  return (
    <div>
      Question ID: {id}
    </div>
  )
}

export default Question;
