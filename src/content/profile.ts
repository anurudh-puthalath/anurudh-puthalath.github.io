import data from "./profile.json";
import { profileSchema, type Profile } from "./schema";

/** Parsed at import: an invalid profile.json fails the build with the field's path. */
export const profile: Profile = profileSchema.parse(data);
