import { countryLabel, locationLabel } from "@/lib/visitor-location";
import { localityPin } from "@/lib/new-user-locations";

test("places read as city, region and country name; missing data stays unknown", () => {
  expect(locationLabel({ city: "Mumbai", region: "MH", country: "IN" })).toBe("Mumbai, MH, India");
  expect(locationLabel({})).toBe("Not available");
  expect(countryLabel(null)).toBe("Not available");
  expect(countryLabel("us")).toBe("United States");
});

test("an Indian head-post-office PIN is not shown as a locality", () => {
  expect(localityPin("110001", "IN")).toBeNull();
  expect(localityPin("110017", "IN")).toBe("110017");
  expect(localityPin("10001", "US")).toBe("10001");
  expect(localityPin(null, "IN")).toBeNull();
});
