import path from 'node:path'
import { rm } from 'node:fs/promises'
import { UPLOADS_DIR } from '../config'

// AUTH-04: is this file really a JPG or PNG? Every PNG starts with the same 8 bytes and every
// JPG with the same 3 ("magic numbers"). The file name and the type the browser sends are
// chosen by the sender, so they prove nothing. Returns the extension to save it with, or null.
export function pictureExtension(bytes: Buffer): 'png' | 'jpg' | null {
  const PNG_START = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
  const JPG_START = [0xff, 0xd8, 0xff]

  if (PNG_START.every((byte, index) => bytes[index] === byte)) {
    return 'png'
  }
  if (JPG_START.every((byte, index) => bytes[index] === byte)) {
    return 'jpg'
  }
  return null
}

// AUTH-04: delete a picture file we saved earlier (after a replace or a remove).
// avatarUrl is what the database stores, e.g. "/uploads/avatar-7-1765467000000.png".
export async function deleteAvatarFile(avatarUrl: string | null) {
  // No picture, or not one of our uploaded files: nothing to delete
  if (!avatarUrl || !avatarUrl.startsWith('/uploads/')) {
    return
  }

  // Only the file name is used, so the path can never point outside server/uploads
  const fileName = path.basename(avatarUrl)

  // force: true = no error if the file is already gone
  await rm(path.join(UPLOADS_DIR, fileName), { force: true })
}