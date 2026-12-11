import { supabase } from "./supabase.jsx";

export const DEFAULT_PODCASTS = [
  {
    id: "pod-01",
    title: "Dr P Podcast Series: Unscripted Voices in Visionary Leadership & Empowerment",
    date_text: "February 10–11, 2027",
    date: "February 10–11, 2027",
    location: "Global & Virtual",
    city: "Global",
    country: "Virtual",
    region: "global",
    category: "podcast",
    image_path: "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=800&q=80",
    image: "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=800&q=80",
    description:
      "Dr P Podcast Series: Unscripted Voices in Visionary Leadership & Empowerment brings together global changemakers, executives, and thought leaders for candid conversations on purpose-driven leadership, empowerment, and lasting impact.",
    full_description: "Theme: Unscripted Voices in Visionary Leadership & Empowerment",
    themes: [
      "Podcast",
      "Virtual",
      "Live Interview",
      "Visionary Leadership",
      "Empowerment",
    ],
    is_published: true,
    display_order: 1,
    start_date: "2027-02-10",
    end_date: "2027-02-11",
    slug: "dr-p-podcast-unscripted-voices-visionary-leadership",
    is_podcast: true,
    calendly_url: "https://calendly.com/drppodcasts/30min",
    external_url: "https://www.drppodcastseries.com/event",
  },
  {
    id: "pod-02",
    title: "Dr P Podcast Series: Minds of Resilience, Healing & Human Potential",
    date_text: "April 22–23, 2027",
    date: "April 22–23, 2027",
    location: "Global & Virtual",
    city: "Global",
    country: "Virtual",
    region: "global",
    category: "podcast",
    image_path: "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=800&q=80",
    image: "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=800&q=80",
    description:
      "Dr P Podcast Series: Minds of Resilience, Healing & Human Potential explores mental wellbeing, emotional strength, healing-centered leadership, and unlocking human potential through unscripted global dialogues.",
    full_description: "Theme: Minds of Resilience, Healing & Human Potential",
    themes: [
      "Podcast",
      "Virtual",
      "Thought Leadership",
      "Resilience",
      "Mental Wellbeing",
    ],
    is_published: true,
    display_order: 2,
    start_date: "2027-04-22",
    end_date: "2027-04-23",
    slug: "dr-p-podcast-minds-of-resilience-healing",
    is_podcast: true,
    calendly_url: "https://calendly.com/drppodcasts/30min",
    external_url: "https://www.drppodcastseries.com/event",
  },
  {
    id: "pod-03",
    title: "Dr P Podcast Series: Conscious Leadership, Purpose & Global Impact",
    date_text: "July 14–15, 2027",
    date: "July 14–15, 2027",
    location: "Global & Virtual",
    city: "Global",
    country: "Virtual",
    region: "global",
    category: "podcast",
    image_path: "https://images.unsplash.com/photo-1589903308904-1010c2294adc?auto=format&fit=crop&w=800&q=80",
    image: "https://images.unsplash.com/photo-1589903308904-1010c2294adc?auto=format&fit=crop&w=800&q=80",
    description:
      "Dr P Podcast Series: Conscious Leadership, Purpose & Global Impact spotlights visionary leaders building purposeful organizations, inclusive communities, and meaningful change across borders.",
    full_description: "Theme: Conscious Leadership, Purpose & Global Impact",
    themes: [
      "Podcast",
      "Virtual",
      "Empowerment",
      "Conscious Leadership",
      "Global Impact",
    ],
    is_published: true,
    display_order: 3,
    start_date: "2027-07-14",
    end_date: "2027-07-15",
    slug: "dr-p-podcast-conscious-leadership-global-impact",
    is_podcast: true,
    calendly_url: "https://calendly.com/drppodcasts/30min",
    external_url: "https://www.drppodcastseries.com/event",
  },
  {
    id: "pod-04",
    title: "Dr P Podcast Series: Future Shapers, Innovation & Transformational Stories",
    date_text: "October 21–22, 2027",
    date: "October 21–22, 2027",
    location: "Global & Virtual",
    city: "Global",
    country: "Virtual",
    region: "global",
    category: "podcast",
    image_path: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80",
    image: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80",
    description:
      "Dr P Podcast Series: Future Shapers, Innovation & Transformational Stories features pioneering voices sharing breakthrough ideas, bold innovation, and inspiring stories shaping tomorrow.",
    full_description: "Theme: Future Shapers, Innovation & Transformational Stories",
    themes: [
      "Podcast",
      "Virtual",
      "Global Voices",
      "Innovation",
      "Transformation",
    ],
    is_published: true,
    display_order: 4,
    start_date: "2027-10-21",
    end_date: "2027-10-22",
    slug: "dr-p-podcast-future-shapers-innovation",
    is_podcast: true,
    calendly_url: "https://calendly.com/drppodcasts/30min",
    external_url: "https://www.drppodcastseries.com/event",
  },
];

function normalizePodcastRow(row) {
  return {
    ...row,
    image: row.image_path || row.image,
    date: row.date_text || row.date,
    fullDescription: row.full_description || row.fullDescription,
    slug: row.slug || row.id,
    is_podcast: true,
    category: "podcast",
    themes: Array.isArray(row.themes)
      ? row.themes
      : typeof row.themes === "string"
        ? row.themes.split(",").map((t) => t.trim()).filter(Boolean)
        : ["Podcast", "Virtual"],
  };
}

export async function fetchPodcastEvents() {
  try {
    const { data, error } = await supabase
      .from("podcast_events")
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return DEFAULT_PODCASTS;
    }

    return data.map(normalizePodcastRow);
  } catch {
    return DEFAULT_PODCASTS;
  }
}

/**
 * Interleaves 1 podcast card per 3-card row (middle position of each row):
 * Row 1: [conf 1, pod 1, conf 2]
 * Row 2: [conf 3, pod 2, conf 4]
 * ...
 */
export function interleavePodcasts(conferences, podcasts) {
  if (!podcasts || podcasts.length === 0) return conferences;
  if (!conferences || conferences.length === 0) return podcasts;

  const result = [];
  let confIdx = 0;
  let podIdx = 0;

  while (confIdx < conferences.length || podIdx < podcasts.length) {
    if (confIdx < conferences.length) {
      result.push(conferences[confIdx++]);
    }
    if (podIdx < podcasts.length) {
      result.push(podcasts[podIdx++]);
    }
    if (confIdx < conferences.length) {
      result.push(conferences[confIdx++]);
    }
  }

  return result;
}
