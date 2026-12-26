// Synthetic nested lists exercise editor history and recovery after the
// original guest collection was retired from the public editor.
import live from "../netlify/editor/schema.gen.mjs";
const guests = {
  "label": "Guest List",
  "fields": [
    {
      "name": "guests",
      "label": "Guests",
      "type": "list",
      "required": true,
      "fields": [
        {
          "name": "id",
          "label": "Guest number",
          "type": "string",
          "required": true
        },
        {
          "name": "name",
          "label": "Full name",
          "type": "string",
          "required": true
        },
        {
          "name": "party",
          "label": "Others on this invitation",
          "type": "list",
          "required": false,
          "fields": [
            {
              "name": "name",
              "label": "Name",
              "type": "string",
              "required": false
            }
          ]
        }
      ]
    }
  ]
};
export default { files: { ...live.files, guests } };
