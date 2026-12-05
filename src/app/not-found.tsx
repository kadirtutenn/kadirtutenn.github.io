import SiteLayout from "./(site)/layout";
import { NotFoundWindow } from "./(site)/not-found";

/** Unmatched URLs: same desktop shell as the (site) group. */
export default function RootNotFound() {
  return (
    <SiteLayout params={Promise.resolve({})}>
      <NotFoundWindow />
    </SiteLayout>
  );
}
