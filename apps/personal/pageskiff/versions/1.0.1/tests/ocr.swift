// Create a real OCR transcript of a generated test page. No Cove user files are read.
import Foundation
import Vision
let request = VNRecognizeTextRequest()
request.recognitionLevel = .accurate
request.recognitionLanguages = ["en-US"]
try VNImageRequestHandler(url: URL(fileURLWithPath: "tests/out/scan.png")).perform([request])
let text = request.results?.compactMap { $0.topCandidates(1).first?.string }.joined(separator: "\n") ?? ""
guard text.contains("harbor") else { exit(1) }
try text.write(toFile: "tests/out/vision.txt", atomically: true, encoding: .utf8)
