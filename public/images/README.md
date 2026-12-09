# Placeholder images

These SVGs keep the layout complete until real workshop photos are available.
Replace each with a real photo (same file name, `.jpg` or `.webp`) or, better,
upload photos in `/admin` → Media / Gallery once those sections are wired up.

| File | Used in | Replace with |
| --- | --- | --- |
| `hero-car.svg` | Homepage hero | A customer's car (or a car in the bay) shot from the side/three-quarter, in a dark setting, lit from above/behind so the roofline catches the light. Landscape, at least 2400 × 1080 px. Leave dark space on the left for the headline. |
| `workshop-bay.svg` | About / asymmetric sections | Technicians working on a car in a service bay at Shreenath Automobiles. Landscape 4:3, at least 1600 × 1200 px. |

## Photo grading (all real photos)

To match the Carbon Motorsport look, give every photo the same treatment:

- Cool, slightly desaturated grade (lower saturation ~15–20 %, white balance a little cool)
- Deep, clean blacks; avoid lifted/faded shadows
- No heavy filters, vignettes or text baked into the photo
- Real photos of the actual workshop only. Never stock photos presented as the workshop
- Export as WebP or JPG, under ~400 KB each (Next.js serves responsive sizes automatically)

Logo files live in `/public/brand`.
