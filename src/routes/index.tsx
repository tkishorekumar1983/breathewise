import { createFileRoute } from "@tanstack/react-router";
import { BreatheWiseApp } from '@/components/breathewise-app';

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head:()=>({meta:[{title:'BreatheWise AI — Air quality overview'},{name:'description',content:'Understand your urban air quality, explore pollutant readings and get context-aware activity guidance.'},{property:'og:title',content:'BreatheWise AI — Air quality overview'},{property:'og:description',content:'Understand your air. Plan a healthier day.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
  component: ()=> <BreatheWiseApp/>,
});
