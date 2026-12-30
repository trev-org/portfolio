/**
 * Photography for the /photos page.
 *
 * HOW TO ADD A PHOTO
 * ------------------
 * Run the add-photo script with the original image file:
 *
 *   npm run photo:add -- ~/Downloads/my-photo.jpg --title "My Photo" \
 *     --location "Somewhere, CA" --camera "Camera Model" \
 *     --alt "What the photo shows"
 *
 * It resizes the image to at most 2048px on the long edge, saves it into
 * `public/photos/` under a lowercase, hyphenated name derived from the
 * title, reads the date taken from the photo's EXIF data (override with
 * --date MM-DD-YYYY), and adds the entry to the `photos` array below.
 * Re-running it for the same title updates the entry instead of
 * duplicating it. See `scripts/add-photo.mjs` for all the options.
 *
 * Then commit and open a PR like any other change — the page updates
 * itself from this list, no other file needs editing.
 *
 * To add a photo by hand instead: put the file in `public/photos/` and
 * add one entry to the array below, in the order you want them to appear
 * (first entry shows first).
 *
 * Fields:
 * - `src` (required): path to the file, starting with `/photos/`.
 * - `alt` (required): short description of the photo, used for
 *   accessibility and if the image fails to load.
 * - `title` (optional): shown as the caption.
 * - `location` (optional): shown under the title.
 * - `takenAt` (required): date taken in MM-DD-YYYY format.
 * - `camera` (required): camera model used to take the photo.
 *
 * Example entry:
 *   {
 *     src: "/photos/golden-gate-sunset.jpg",
 *     alt: "Sunset over the Golden Gate Bridge",
 *     title: "Golden Gate Sunset",
 *     location: "San Francisco, CA",
 *     takenAt: "10-15-2026",
 *     camera: "Kodak PIXPRO FZ55",
 *   },
 */

export interface Photo {
  src: string;
  alt: string;
  title?: string;
  location?: string;
  takenAt: string;
  camera: string;
}

export const photos: Photo[] = [
  {
    src: "/photos/amsterdam-canal.jpg",
    alt: "Canal houses and the Zuiderkerk tower along a canal in Amsterdam",
    title: "Amsterdam Canal",
    location: "Amsterdam, Netherlands",
    takenAt: "09-09-2026",
    camera: "Kodak PIXPRO FZ55",
  },
  {
    src: "/photos/nobu-malibu.jpg",
    alt: "The oceanfront patio at Nobu in Malibu overlooking the Pacific Ocean",
    title: "Nobu Malibu",
    location: "Malibu, CA",
    takenAt: "11-02-2026",
    camera: "Kodak PIXPRO FZ55",
  },
  {
    src: "/photos/lands-end.jpg",
    alt: "The Sutro Baths ruins and Seal Rocks at Lands End in San Francisco",
    title: "Lands End",
    location: "San Francisco, CA",
    takenAt: "06-08-2026",
    camera: "Kodak PIXPRO FZ55",
  },
  {
    src: "/photos/pacifica-sunset.jpg",
    alt: "Sunset over the Pacific Ocean in Pacifica, with a camper van parked along the coast road",
    title: "Pacifica Sunset",
    location: "Pacifica, CA",
    takenAt: "01-08-2026",
    camera: "iPhone 14",
  },
  {
    src: "/photos/lake-tahoe.jpg",
    alt: "A pink bicycle parked by a bench on a sandy Lake Tahoe beach, with mountains across the water",
    title: "Lake Tahoe",
    location: "Lake Tahoe, CA",
    takenAt: "07-19-2026",
    camera: "Kodak PIXPRO FZ55",
  },
  {
    src: "/photos/flower.jpg",
    alt: "A black-eyed Susan with yellow petals and a dark brown center, framed by white trim and gray house siding",
    title: "Black-Eyed Susan",
    location: "Lewis Center, OH",
    takenAt: "07-04-2022",
    camera: "iPhone SE (Gen 2)",
  },
  {
    src: "/photos/granite-shoreline.jpg",
    alt: "A person standing on large granite boulders looking out over a deep blue alpine lake, with pine-covered rocks on the left and distant snow-dusted mountains under a clear sky",
    title: "Granite Shoreline",
    location: "Tahoe City, CA",
    takenAt: "07-03-2026",
    camera: "Kodak PIXPRO FZ55",
  },
  {
    src: "/photos/lake-raven.jpg",
    alt: "A black raven perched on a sunlit boulder along a rocky lake shore, with a pine tree and wooden railing to the left and a small tree-covered island across the blue water",
    title: "Lake Raven",
    location: "Jackson, WY",
    takenAt: "10-06-2026",
    camera: "Kodak PIXPRO FZ55",
  },
  {
    src: "/photos/mountain-aspens.jpg",
    alt: "Pine-covered mountain slopes rising above a valley dotted with bright yellow autumn aspens, viewed from a grassy hillside under a clear sky",
    title: "Mountain Aspens",
    location: "Jackson, WY",
    takenAt: "10-07-2026",
    camera: "Kodak PIXPRO FZ55",
  },
];
