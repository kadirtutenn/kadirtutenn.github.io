import { AppWindow } from "@/components/AppWindow";
import { Empty } from "@/components/content/Badges";
import { Doc, DocHeader } from "@/components/content/Page";
import { PlacesExplorer, type PlaceRow } from "@/components/content/PlacesExplorer";
import { fmtRange, placeStats } from "@/components/content/util";
import { listEntries, str } from "@/content/queries";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Places",
  description: "An interactive map of countries, cities and places I have visited, with notes and observations.",
  path: "/places",
});

export default async function PlacesPage() {
  const places = (await listEntries("place")).filter((p) => Number.isFinite(p.data.lat) && Number.isFinite(p.data.lng));
  const s = placeStats(places);
  const rows: PlaceRow[] = places.map((p) => ({
    slug: p.slug,
    title: p.title,
    lat: Number(p.data.lat),
    lng: Number(p.data.lng),
    country: str(p.data.country),
    city: str(p.data.city),
    when: fmtRange(p.data.visitedFrom, p.data.visitedTo, false),
    favorite: p.data.favorite === true,
  }));
  const stats = [
    [s.countries, s.countries === 1 ? "country" : "countries"],
    [s.cities, s.cities === 1 ? "city" : "cities"],
    [s.trips, s.trips === 1 ? "trip" : "trips"],
    [s.days, s.days === 1 ? "day away" : "days away"],
    [s.favorites, s.favorites === 1 ? "favourite" : "favourites"],
  ] as const;

  return (
    <AppWindow app="places" path="/places">
      <JsonLd data={breadcrumbJsonLd([{ name: "Places", path: "/places" }])} />
      <Doc wide>
        <DocHeader lede="Places I have been, with notes and observations. Only places I have chosen to publish are shown; there are no addresses or live locations." />
        {places.length ? (
          <>
            <dl className="stats" aria-label="Travel statistics, calculated from the places below">
              {stats
                .filter(([n], i) => n > 0 || i < 2)
                .map(([n, label]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{n}</dd>
                  </div>
                ))}
            </dl>
            <PlacesExplorer places={rows} />
          </>
        ) : (
          <Empty>No places have been published yet. When they are, they will appear on a map here with notes for each.</Empty>
        )}
      </Doc>
    </AppWindow>
  );
}
