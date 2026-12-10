import ActivityKit
import Foundation

@available(iOS 16.1, *)
struct RestTimerAttributes: ActivityAttributes {
    public struct ContentState: Codable, Hashable {
        /// `seance` | `repos` | `pause`
        var phase: String
        var sessionName: String
        var sessionStartDate: Date
        var restStartDate: Date?
        var restEndDate: Date?
        var exerciseName: String
        var exerciseImageKey: String?
        var setIndex: Int
        var setCount: Int
        var weightKg: Double
        var reps: Int
        var nextLabel: String
        var exoIndex: Int
        var exoCount: Int
        var totalKg: Int
    }

    var title: String
}
