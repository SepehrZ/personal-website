import { HotelApp } from '@/components/hotel/HotelApp';
import { SiteBar } from '@/components/SiteBar';

export default function HotelPage() {
  return (
    <>
      <SiteBar page="Hotel front desk" />
      <HotelApp />
    </>
  );
}
