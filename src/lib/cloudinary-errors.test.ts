import { describe, expect, it } from "vitest";

import { parseMsg } from "@/i18n/message";

import { cloudinaryErrorMessage } from "./cloudinary-errors";

describe("cloudinaryErrorMessage", () => {
  it("points to the wrong setting", () => {
    expect(parseMsg(cloudinaryErrorMessage("Invalid cloud_name Root")).values).toEqual({
      name: "CLOUDINARY_CLOUD_NAME",
    });
    expect(parseMsg(cloudinaryErrorMessage("Invalid api_key 1234")).values).toEqual({
      name: "CLOUDINARY_API_KEY",
    });
    expect(
      parseMsg(cloudinaryErrorMessage("Invalid Signature abc. String to sign - 'folder=x'."))
        .values,
    ).toEqual({ name: "CLOUDINARY_API_SECRET" });
  });
  it("keeps other messages short and drops the string to sign", () => {
    expect(parseMsg(cloudinaryErrorMessage("Something odd - String to sign - 'a=b'"))).toEqual({
      key: "errors.avatar.failedWith",
      values: { reason: "Something odd" },
    });
    expect(cloudinaryErrorMessage(undefined)).toBe("errors.avatar.failed");
  });
});
