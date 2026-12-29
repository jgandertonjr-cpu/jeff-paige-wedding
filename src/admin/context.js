// Guest-facing names, navigation and conditions. Read the draft, including
// reorders, so a hint and a preview point at the same thing.
export const pages = {
  home: "index",
  details: "details",
  travel: "travel",
  registry: "registry",
  rsvp: "rsvp",
  story: "our-story",
  party: "wedding-party",
  afterparty: "after-party",
  faq: "faq",
  gallery: "gallery",
  notfound: "404",
};
export const names = {
  home: "Home",
  details: "Details",
  travel: "Travel & Stay",
  registry: "Registry",
  rsvp: "RSVP",
  story: "Our Story",
  party: "Wedding Party",
  afterparty: "After Party",
  faq: "FAQ",
  gallery: "Gallery",
  notfound: "Page not found",
  site: "Names, date & venue",
  theme: "Colors",
  nav: "Menu",
};

export function pageOrder(data) {
  const links = [...data.nav.essentials, ...data.nav.more];
  const keys = links.map((link) => Object.keys(pages).find((key) => pages[key] + ".html" === link.url));
  return [...new Set(["home", ...keys, ...Object.keys(pages)])].filter((key) => key && key !== "notfound");
}

export function ceremonyIndices(data) {
  const row = data.details.ceremony.items.findIndex((item) => /^(ceremony )?(start )?time$/i.test(item.label.trim()));
  const event = data.details.schedule.events.findIndex((item) => /^ceremony$/i.test(item.title.trim()));
  return { row, event };
}

export function ceremony(data) {
  const { row, event } = ceremonyIndices(data);
  return {
    row: row < 0 ? "" : `/ceremony/items/${row}/value`,
    event: event < 0 ? "" : `/schedule/events/${event}/time`,
  };
}

export function combined(data) {
  const order = data.home.section_order;
  return order[order.indexOf("countdown") + 1] === "save_the_date";
}

export function roomReady(data) {
  const b = data.travel.room_block;
  return !!(
    (b.hotel_name && b.hotel_name !== data.travel.labels.to_be_announced) ||
    b.booking_url ||
    b.deadline ||
    b.booking_note ||
    b.hotel_details
  );
}

export function registryReady(data) {
  const r = data.registry;
  return r.amazon.url && !r.amazon.url.includes("YOUR-REGISTRY-ID") && !r.coming_soon.enabled;
}

export function pageNotes(d) {
  const hotels = d.travel.nearby.hotels.length;
  return {
    home: combined(d) ? "Cover, welcome, photos & Explore" : "Cover, countdown, photos & Explore",
    details: d.details.schedule.events.some((e) => e.time)
      ? "Venue, parking & schedule"
      : "Venue & parking · Schedule pending",
    travel: [
      roomReady(d) ? "Room block details" : "Room block pending",
      hotels ? hotels + " nearby" : "River walk",
    ].join(" · "),
    registry: registryReady(d)
      ? d.registry.cash_fund.enabled
        ? "Registry & fund"
        : "Registry link shown"
      : "Coming soon",
    rsvp: d.rsvp.rsvp_open ? "Open · Invitation code required" : "Closed · Save the date",
    story: d.story.events.length + " chapters · Proposal link",
    party: d.party.show_party ? "In the menu & Explore" : "Hidden from the menu & Explore",
    afterparty: d.afterparty.expanded ? "Full details & directions" : "Short version · Time & attire",
    faq: d.faq.questions.length + " questions & answers",
    gallery: d.gallery.photos.length + " photos · Wedding note",
    site: "Calendar, contact, footer & sharing",
    nav: "Wording & order",
    theme: "Text, buttons & backgrounds",
    notfound: "Message & return links",
  };
}

export function titleFor(e, d) {
  const { file, path } = e;
  if (file === "details") {
    const times = ceremony(d);
    if (path === times.row) return "Ceremony time";
    if (path === times.event) return "Ceremony in the schedule";
    if (path.endsWith("/value")) return e.trail.at(-2);
  }
  const labels = {
    "travel/room_block/booking_url": "Hotel booking link",
    "travel/room_block/deadline": "Hotel booking deadline",
    "travel/walk/text": "River walk description",
    "home/welcome/illustration": "Bridge illustration",
    "home/hero/photo_alt": "Cover photo description",
    "home/photos/items": "Three-photo strip",
    "home/quick_links/rsvp": "RSVP message while closed",
    "story/events": "Story chapters",
    "gallery/photos": "Gallery photos",
    "rsvp/form_intro/label": "Open RSVP message",
    "details/schedule/subtitle": "While times are pending",
    "travel/nearby/hotels": "Nearby hotels",
    "travel/room_block/intro": "While the room block is pending",
    "faq/list_header/title": "Screen reader heading",
    "rsvp/rsvp_open": "Open RSVPs",
  };
  return labels[file + path] || e.field.label;
}

// Conditions are reminders, never filters. Hidden content can be prepared ahead of time.
export function guidance(file, path, d) {
  const key = file + path;
  const [, group, field] = path.split("/");
  if (file === "home" && (field === "day_message" || field === "after_message"))
    return "At midnight Eastern the days turn into the wedding day message. Add an optional message for the next day and beyond. Leave it empty to keep the wedding day wording.";
  if (group === "seo")
    return field?.startsWith("social")
      ? "Used when someone shares this page. Leave blank to use its browser title or search description. The picture is shared across pages."
      : "Appears in tabs or search results. Check dates and names here after changing shared details.";
  if (file === "site") {
    if (group === "couple")
      return "First names change the initials, invitation and footer. Check the calendar title, sharing image, page titles, photo descriptions and personal messages separately.";
    if (group === "venue")
      return "Updates the invitation, directions, calendar and closed RSVP. Check parking, the after party, FAQ and any written addresses too.";
    if (group === "calendar")
      return "New calendar copies only. Times are Eastern. No start means all day. The pending note disappears when a ceremony time is posted. A start without an end gives six hours. Details has its own schedule.";
    if (group === "wedding_date")
      return "Updates the countdown, date lines, calendar and gallery timing. Check the final story chapter, sharing image, descriptions and deadlines separately.";
    if (group === "email")
      return "Updates the FAQ header and contact buttons, including RSVP. Check email addresses typed inside answers separately.";
    if (group.startsWith("share"))
      return "Used when sharing any wedding page. A wide photo works best. A blank description uses your names, date and venue. Text printed on a picture stays as it is.";
    if (group === "footer_text")
      return "Appears at the bottom of every page. Names and the year in this line are typed separately.";
    if (group === "labels")
      return "Shared wording. Calendar choices appear wherever guests can save the date. Copy address is on Travel.";
  }
  if (file === "nav")
    return "The first group also forms the phone shortcuts. Desktop keeps RSVP last. Wedding Party is skipped while hidden. Explore has its own wording.";
  if (file === "theme")
    return "Used across the site. Review checks readability. Preview both a light page and a green banner.";
  if (file === "home") {
    if (group === "section_order" || group === "countdown" || key === "home/save_the_date/label") {
      return (
        (combined(d) ? "Combined now. " : "Separate now. ") +
        "Countdown directly before Save the Date makes one band. Separate them to show the countdown heading and Save the Date label. The number uses the wedding date."
      );
    }
    if (group === "hero")
      return "The invitation uses the shared names, date and venue. Check the photo description and crop when changing the cover.";
    if (group === "welcome" && field?.startsWith("illustration"))
      return "Only in the welcome note. Remove the picture to hide the drawing and its description.";
    if (group === "photos")
      return "Always three. Guests swipe on phones and see a row on larger screens. The gallery is separate.";
    if (group === "quick_links" || group === "labels")
      return "Explore shows Wedding Party when it’s on, otherwise FAQ. FAQ uses its page title. Opening RSVPs replaces the closed message with the RSVP form introduction.";
  }
  if (file === "details") {
    if (path === ceremony(d).row)
      return "Shown beside the venue. Leave blank to hide this row. The calendar has its own start time. Check the FAQ about arrival too.";
    if (group === "ceremony")
      return "A blank value hides the whole row, including its note. Check matching parking and clothing advice in FAQ and Travel.";
    if (group === "schedule")
      return "Only events with a time appear. The first confirmed time replaces the pending note. Calendar times are separate.";
    if (group === "reception")
      return "Appears under the celebration. Check After Party if the place or timing changes.";
  }
  if (file === "travel") {
    if (group === "walk")
      return "Clear the description to hide the walk. The map needs both a landmark and link text. The story link needs link text and one selected chapter in Our Story.";
    if (group === "nearby" || field === "visit_website")
      return "This section stays hidden until you add a hotel. Each website button needs a link. The room block is separate.";
    if (group === "tips")
      return "One tip uses its own title. Two or more also show the section heading. No tips hides the section.";
    if (group === "room_block" || ["book_your_room", "block_deadline"].includes(field))
      return "A name, deadline, booking note, address or link replaces the pending message. Only a link shows the booking button. Check the hotel answer in FAQ.";
  }
  if (file === "party")
    return "Turning this on adds the people, menu links and Explore link in place of FAQ. While hidden, a direct visit still shows the title and closing message.";
  if (file === "afterparty")
    return "The short page shows the place, welcome, time, dress code and ride link. Turn on full details for the address, map, time note, activities and section order. No map address shows the map note.";
  if (file === "story" && group === "events")
    return "The selected chapter follows its photo and story when moved. Choosing one for Travel’s river walk replaces the previous selection. The date label is what guests read.";
  if (file === "gallery")
    return group === "wedding_photos" || group === "labels"
      ? "Hidden through the wedding day. Appears after midnight Eastern when the page opens."
      : "Order changes the large tiles. Check phone and desktop crops. This album is separate from the three home photos.";
  if (file === "registry") {
    if (group === "shipping_note")
      return "When enabled this appears even on Coming Soon. With a single registry link it joins the introduction.";
    if (["amazon", "cash_fund", "coming_soon", "intro"].includes(group))
      return "A real registry link and Coming Soon off show the button. The cash fund adds a second card and reveals both card headings and notes. Its button needs a link.";
    if (group === "photo_alt" || group === "focus") return "Only used when there’s a registry photo.";
  }
  if (file === "rsvp") {
    if (group === "rsvp_open")
      return "Check invitations and codes in the private dashboard first. Publishing this switch also changes Home. The deadline is a message and won’t close replies for you.";
    if (group === "closed_notice" || path === "/hero/title" || ["/labels/help", "/labels/email_us"].includes(path))
      return "While closed, guests see the date and venue. The page title and contact link appear both ways.";
    if (group === "meal_options")
      return "Only guests who accept see meals. Keep codes unique and unchanged once replies open. Add meals before opening. Undo can’t remove codes while replies are open.";
    if (group === "extra_questions")
      return "Only for guests who accept while replies are open. Each question needs its own switch turned on.";
    return "Shown when RSVPs open. The form’s short introduction also appears in Explore. Guest questions follow a valid invitation code. Thanks appear after sending.";
  }
  if (file === "faq")
    return "Check matching details on the other pages. Links and email addresses inside an answer are separate from shared settings.";
  return "";
}

export function previewTarget(file, path, data) {
  const [, group, second] = (path || "").split("/");
  const index = (s) => (/^\d+$/.test(s) ? Number(s) + 1 : 0);
  const anchors = {
    home: {
      welcome: "welcome-heading",
      photos: "favorite-photos",
      countdown: combined(data) ? "cta-heading" : "countdown-heading",
      save_the_date: "cta-heading",
      quick_links: "quicklinks-heading",
    },
    details: {
      ceremony: "ceremony-heading",
      reception: "reception-heading",
      schedule: data.details.schedule.events.some((e) => e.time) ? "schedule-heading" : "main-content",
      cta: "details-next",
    },
    travel: {
      room_block: "hotel-block-heading",
      nearby: data.travel.nearby.hotels.length ? "nearby-hotels-heading" : "hotel-block-heading",
      airports: "airport-heading",
      tips: data.travel.tips.list.length ? "tips-heading" : "main-content",
      walk: data.travel.walk.text ? "walk-heading" : "main-content",
    },
    party: data.party.show_party
      ? { bridesmaids: "bridesmaids-heading", groomsmen: "groomsmen-heading", cta: "party-next" }
      : { cta: "party-next" },
    afterparty: {
      details: "afterparty-details-heading",
      expect: data.afterparty.expanded ? "expect-heading" : "afterparty-details-heading",
      cta: data.afterparty.expanded ? "after-next" : "afterparty-details-heading",
    },
    story: {
      events: data.story.events.length ? "moment-" + (index(second) || 1) : "timeline-heading",
      cta: "story-next",
    },
    faq: { questions: index(second) ? "question-" + index(second) : "faq-heading", cta: "faq-next" },
    gallery: { photos: index(second) ? "photo-" + index(second) : "gallery-heading" },
    registry: {
      amazon: "registry-intro",
      intro: "registry-intro",
      cash_fund: "registry-intro",
      shipping_note: "registry-intro",
      coming_soon: "registry-intro",
    },
  };
  const byLabel = {
    home: {
      view_the_gallery: "favorite-photos",
      our_story: "welcome-heading",
      plan_your_trip: "cta-heading",
      days: anchors.home.countdown,
      card_our_story: "quicklinks-heading",
      card_details: "quicklinks-heading",
      card_rsvp: "quicklinks-heading",
      card_wedding_party: "quicklinks-heading",
    },
    travel: {
      book_your_room: "hotel-block-heading",
      block_deadline: "hotel-block-heading",
      visit_website: anchors.travel.nearby,
    },
    details: { address: "ceremony-heading", plan_your_trip: "details-next" },
    faq: { see_the_details: "faq-next", email_us: "faq-next" },
    party: { see_the_details: "party-next" },
    story: { view_details: "story-next" },
  };
  const anchor =
    (group === "labels" && byLabel[file]?.[second]) ||
    (file === "rsvp" && group !== "hero"
      ? "rsvp-heading"
      : (file === "site" && group === "footer_text") || file === "nav"
        ? "footer-nav"
        : anchors[file]?.[group]);
  return (pages[file] || "index") + ".html" + (anchor ? "#" + anchor : "");
}
