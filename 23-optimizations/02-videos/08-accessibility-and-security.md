# Accessibility, privacy, and security

A video is usable only if people can operate it, understand it, and receive it without exposing the page to untrusted media or unnecessary third-party behavior. Accessibility, privacy, and security are separate concerns. Captions do not authorize a private file. A signed URL does not make a video understandable.

The primary example is a fictional airline presentation. Its captions are educational text. They are not certified aviation safety instructions.

## Accessibility

Native playback controls give the visitor a browser-provided way to play, pause, seek, and change volume. They are the starting point for keyboard accessibility. Custom controls must be reachable by keyboard, must have accessible names, and must expose their state.

An accessible control label tells assistive technology what the control does. "Play" is insufficient when several videos are on the page. "Play Lisbon destination presentation" identifies the target.

**Captions** are text alternatives for spoken dialogue and meaningful audio information. They are synchronized with the media and can include speaker identification and important sounds.

**Subtitles** commonly provide dialogue text or translation for viewers who can hear the audio. They may omit sounds that captions include.

**Transcripts** are text representations of multimedia content that can be consumed independently of playback. A descriptive transcript also includes important visual information.

**Audio descriptions** are narration that provides important visual information not communicated by the existing audio. A destination film that shows a gate number without speaking it may need description for people who cannot see the picture.

**Video descriptions** can also mean a text description of the video's purpose, placed near the player so the visitor knows what the media contains before playing it.

Reduced-motion preferences matter when video is used as decoration. Non-essential autoplay and looping motion should be avoidable.

Loading states should be announced or at least written as text, not only as a visual spinner. Error states should explain that the video could not be played and should leave the transcript available.

Captions alone do not make every video fully accessible. A video with important unspoken visual information may also need audio description or a descriptive transcript. Requirements depend on the content and on the applicable accessibility standards. W3C guidance treats captions, transcripts, and description of visual information as distinct needs.

A transcript does not automatically replace synchronized captions when captions are required. A transcript helps people who want to read the content. Captions help people who are watching and cannot hear the audio, including people who need the timing of the speech.

## WebVTT

WebVTT is a text format for timed cues. A file begins with the `WEBVTT` header. Each cue has a start timestamp, an end timestamp, and cue text. Language-specific caption files let the player offer more than one language.

```text
WEBVTT

00:00:00.000 --> 00:00:04.000
Welcome aboard this fictional coastal route presentation.

00:00:04.500 --> 00:00:09.000
The narrator describes the destination skyline as the aircraft approaches.
```

The header identifies the file. A blank line separates the header from the cues. Each timestamp uses hours, minutes, seconds, and milliseconds. The arrow separates the start from the end. The following lines are the cue text. Cues should be ordered, and their intervals should match the real media before production use.

The `track` element attaches a text track to a media element.

| Property | Role |
| --- | --- |
| `kind` | The purpose of the track. |
| `src` | The URL of the WebVTT file. |
| `srcLang` | The language of the track, such as `en`. |
| `label` | The name shown to the visitor when choosing a track. |
| `default` | Marks the track that should be used when the visitor has not chosen another. |

Track kinds include `captions`, `subtitles`, `descriptions`, `chapters`, and `metadata`. Browser support and the way each kind is presented can vary. Captions and subtitles are the kinds most commonly shown as timed text. Descriptions can supply text for visual information. Chapters can label sections. Metadata tracks are generally not displayed as captions.

If `kind` is set, `srcLang` should be set as well. Cross-origin caption files must be allowed by CORS when the media element requests them from another origin. A caption file that the browser cannot read will not appear, even if the video itself plays.

## Privacy

A third-party embedded player can cause the browser to contact another origin, store cookies or other data, send referrer information, and load tracking or analytics scripts. Those requests can happen when the iframe is created, which may be before the visitor has decided to watch.

Click-to-load embedding delays that contact until the visitor activates the facade. It reduces unnecessary third-party requests. It does not automatically constitute legally valid consent.

Privacy-enhanced embed domains can change some storage behavior of a provider's player. They do not automatically remove tracking or consent obligations. This chapter does not draw jurisdiction-specific legal conclusions.

A first-party video served from the organization's own media origin avoids the third-party player. It can still collect analytics if the application adds them. Privacy-conscious design collects only what the product needs and does not treat playback as a reason to identify the visitor unnecessarily.

## Security

**Cross-Origin Resource Sharing** controls whether a page may read a response from another origin. Media Source Extensions and cross-origin caption requests need the media host to allow the page origin. CORS is not an authentication or authorization mechanism. A public file can send permissive CORS headers and still be public. A private file needs authorization in addition to any CORS policy.

**Content Security Policy** limits which origins the page may use. Relevant directives include:

- `media-src` for video and audio resources.
- `frame-src` for iframes, including embedded players.
- `connect-src` for script-initiated requests, including HLS.js requests for playlists and segments.
- `img-src` for poster images.

An MSE-based player may require additional policy allowances, including `blob:` URLs used as media sources, and worker configuration when the library loads a worker. The exact allowance depends on the implementation and should be as narrow as that implementation requires. A broad wildcard policy is not the default solution. This collection does not modify any security configuration.

**Permissions Policy** can restrict autoplay, fullscreen, and picture-in-picture. **Referrer Policy** limits the URL information sent with requests. Media should be delivered over HTTPS. A secure page that requests media over HTTP can be blocked as mixed content.

Trusted media origins should be an allowlist chosen by the application. A URL taken from content should be validated before it is rendered as a media source or as an iframe source. An unrestricted external URL can point the player at an unexpected host.

Signed multimedia URLs grant temporary access to a private object. Private video authorization happens on the server, which decides whether the current visitor may receive a playable URL. The browser then requests that URL. Hiding the URL from the initial HTML is not enough if the URL remains valid for anyone who obtains it.

## Streaming requests and access control

HLS playback may request playlists, multimedia segments, encryption keys where the stream is encrypted, and subtitle resources. Each of those resources must be served with appropriate access controls and CORS behavior. Protecting the manifest while leaving segments or keys publicly readable does not protect the presentation. Allowing the page to read a playlist does not authorize a visitor who should not receive it.

## Private content

Public multimedia resources can be requested without a visitor-specific credential. Authenticated media delivery requires the delivery path to check authorization, often by accepting only an expiring signed URL or a request that carries a valid session at the media edge.

A signed URL typically includes an expiration and a signature that the delivery system can verify. The application server creates it after checking authorization. The signature secret stays on the server. This collection does not implement signing and does not include credentials.

CDN access restrictions can limit which requests the edge will serve. They complement authorization. They do not replace it.

Hiding a player control or removing a download button does not prevent all downloading or redistribution. `controlsList` is not an effective digital rights management mechanism. A visitor who can play the media can often obtain the bytes the browser already received.

Encrypted Media Extensions let a browser use a content decryption module. Digital Rights Management uses that path to control playback of protected media. These topics remain conceptual here. This collection does not implement DRM, signing infrastructure, or encryption key management, and it does not provide instructions for bypassing content protection.

## Enterprise decisions

An enterprise airline multimedia platform should decide, for each video, whether the media is public, who may watch it, and which origin serves it. Passenger-information videos that are public can use native controls, captions, and a transcript. Internal training videos should use authorized URLs and should not be placed in a public bucket. Marketing embeds should be reviewed for third-party requests and should not load before they are needed. Security policy should name the media, image, frame, and connection origins the product actually uses.

## Advantages and limitations

Native controls, captions, and a transcript cover a large part of ordinary video accessibility. They do not cover every content type. Signed URLs reduce casual access to private media. They do not prevent redistribution by an authorized viewer.

## Architectural implications

Accessibility belongs in the media contract: every published video needs a language, captions when speech or meaningful sound is present, and a text alternative appropriate to the content. Security belongs in the delivery contract: origins, policies, and authorization are decided before a URL is rendered. Privacy belongs in the embed decision: a third-party player is a data-sharing choice, not only a visual component.
