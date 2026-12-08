import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin)
gsap.defaults({ ease: 'power3.out', duration: 0.9 })

export const EASE = 'cubic-bezier(.36,.33,0,1)'
export { gsap, ScrollTrigger, SplitText }
