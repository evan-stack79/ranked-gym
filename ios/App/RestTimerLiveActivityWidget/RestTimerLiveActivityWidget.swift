import ActivityKit
import SwiftUI
import UIKit
import WidgetKit

private enum RG {
    static let red = Color(red: 1, green: 7 / 255, blue: 2 / 255)
    static let black = Color.black
    static let gray = Color(red: 42 / 255, green: 44 / 255, blue: 46 / 255)
    static let white55 = Color.white.opacity(0.55)
}

struct RestTimerLiveActivityWidget: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: RestTimerAttributes.self) { context in
            SessionLockScreenCard(state: context.state)
                .activityBackgroundTint(RG.black)
        } dynamicIsland: { context in
            DynamicIsland {
                // Keep the 126×37 camera zone clear — all content in .bottom.
                DynamicIslandExpandedRegion(.leading) {
                    EmptyView()
                }
                DynamicIslandExpandedRegion(.trailing) {
                    EmptyView()
                }
                DynamicIslandExpandedRegion(.center) {
                    Color.clear.frame(width: 126, height: 37)
                }
                DynamicIslandExpandedRegion(.bottom) {
                    SessionExpandedBody(state: context.state)
                }
            } compactLeading: {
                CompactLeading(state: context.state)
            } compactTrailing: {
                CompactTrailing(state: context.state)
            } minimal: {
                ExerciseThumb(key: context.state.exerciseImageKey, size: 20)
            }
        }
    }
}

// MARK: - Lock screen / expanded shared chrome

private struct SessionLockScreenCard: View {
    let state: RestTimerAttributes.ContentState

    var body: some View {
        SessionExpandedBody(state: state)
            .padding(.horizontal, 18)
            .padding(.vertical, 15)
            .frame(maxWidth: .infinity)
            .background(
                RoundedRectangle(cornerRadius: 44, style: .continuous)
                    .fill(RG.black)
            )
    }
}

private struct SessionExpandedBody: View {
    let state: RestTimerAttributes.ContentState

    private var phase: String { state.phase }

    var body: some View {
        Group {
            if phase == "pause" {
                StatsCard(state: state)
                    .frame(height: 98, alignment: .top)
            } else if phase == "repos" {
                ReposCard(state: state)
                    .frame(height: 160, alignment: .top)
            } else {
                SeanceCard(state: state)
                    .frame(height: 152, alignment: .top)
            }
        }
    }
}

// MARK: - Série (active set)

private struct SeanceCard: View {
    let state: RestTimerAttributes.ContentState

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HeaderRow(state: state)
            ExerciseRow(state: state, subtitle: "Série \(state.setIndex) sur \(state.setCount)")
            HStack(alignment: .center, spacing: 12) {
                WeightRepsLabel(weightKg: state.weightKg, reps: state.reps)
                Spacer(minLength: 0)
                if #available(iOS 17, *) {
                    // TODO: LiveActivityIntent — complete set
                    CheckButtonVisual()
                } else {
                    CheckButtonVisual()
                }
            }
            .frame(height: 40)
        }
    }
}

// MARK: - Repos

private struct ReposCard: View {
    let state: RestTimerAttributes.ContentState

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HeaderRow(state: state)
            ExerciseRow(
                state: state,
                subtitle: state.nextLabel.isEmpty
                    ? "Ensuite : série \(min(state.setIndex + 1, state.setCount)) sur \(state.setCount)"
                    : state.nextLabel
            )
            RestProgressBar(state: state)
            RestControlsRow(state: state)
                .frame(height: 32)
        }
    }
}

// MARK: - Stats (pause)

private struct StatsCard: View {
    let state: RestTimerAttributes.ContentState

    var body: some View {
        VStack(alignment: .trailing, spacing: 8) {
            if #available(iOS 17, *) {
                // TODO: LiveActivityIntent — toggle pause
                PauseIconVisual()
            } else {
                PauseIconVisual()
            }

            HStack(alignment: .top, spacing: 16) {
                StatColumn(
                    value: frozenClock(state.sessionStartDate),
                    label: "DURÉE",
                    valueColor: RG.red
                )
                StatColumn(
                    value: "\(state.exoIndex)/\(state.exoCount)",
                    label: "EXOS",
                    valueColor: .white
                )
                StatColumn(
                    value: formatTotalKg(state.totalKg),
                    label: "KG SOULEVÉS",
                    valueColor: .white
                )
            }
            .frame(maxWidth: .infinity)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
    }
}

private struct StatColumn: View {
    let value: String
    let label: String
    let valueColor: Color

    var body: some View {
        VStack(spacing: 4) {
            Text(value)
                .font(.system(size: 32, weight: .black).width(.condensed))
                .monospacedDigit()
                .foregroundStyle(valueColor)
                .lineLimit(1)
                .minimumScaleFactor(0.7)
            Text(label)
                .font(.system(size: 10, weight: .heavy).width(.condensed))
                .foregroundStyle(RG.white55)
                .lineLimit(1)
                .minimumScaleFactor(0.8)
        }
        .frame(maxWidth: .infinity)
    }
}

// MARK: - Rows

private struct HeaderRow: View {
    let state: RestTimerAttributes.ContentState

    var body: some View {
        HStack(alignment: .firstTextBaseline, spacing: 0) {
            HStack(spacing: 6) {
                Text("RG")
                    .font(.system(size: 9, weight: .black).width(.condensed))
                    .foregroundStyle(.white)
                    .frame(width: 18, height: 18)
                    .background(
                        RoundedRectangle(cornerRadius: 5, style: .continuous)
                            .fill(RG.red)
                    )
                Text(state.sessionName.uppercased())
                    .font(.system(size: 12, weight: .bold).width(.condensed))
                    .tracking(12 * 0.08)
                    .foregroundStyle(RG.white55)
                    .lineLimit(1)
            }
            Spacer(minLength: 8)
            SessionTimerText(start: state.sessionStartDate, paused: state.phase == "pause")
                .font(.system(size: 15, weight: .heavy).width(.condensed))
                .monospacedDigit()
                .foregroundStyle(.white)
        }
        .frame(height: 18)
    }
}

private struct ExerciseRow: View {
    let state: RestTimerAttributes.ContentState
    let subtitle: String

    var body: some View {
        HStack(alignment: .center, spacing: 12) {
            ExerciseThumb(key: state.exerciseImageKey, size: 40)
            VStack(alignment: .leading, spacing: 2) {
                Text(state.exerciseName.uppercased())
                    .font(.system(size: 18, weight: .heavy).width(.condensed))
                    .foregroundStyle(.white)
                    .lineLimit(1)
                    .minimumScaleFactor(0.75)
                Text(subtitle)
                    .font(.system(size: 13, weight: .medium).width(.condensed))
                    .foregroundStyle(RG.white55)
                    .lineLimit(1)
                    .minimumScaleFactor(0.8)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .frame(height: 40)
    }
}

private struct WeightRepsLabel: View {
    let weightKg: Double
    let reps: Int

    var body: some View {
        HStack(alignment: .firstTextBaseline, spacing: 4) {
            Text(weightLabel(weightKg))
                .font(.system(size: 34, weight: .black).width(.condensed))
                .monospacedDigit()
            Text("KG")
                .font(.system(size: 18, weight: .black).width(.condensed))
            Text("×")
                .font(.system(size: 18, weight: .black).width(.condensed))
            Text("\(reps)")
                .font(.system(size: 34, weight: .black).width(.condensed))
                .monospacedDigit()
        }
        .foregroundStyle(.white)
        .lineLimit(1)
        .minimumScaleFactor(0.7)
    }
}

private struct RestProgressBar: View {
    let state: RestTimerAttributes.ContentState

    var body: some View {
        ZStack {
            Capsule()
                .fill(RG.gray)
                .frame(height: 4)
            if let start = state.restStartDate, let end = state.restEndDate, end > start {
                ProgressView(timerInterval: start...end, countsDown: true, label: { EmptyView() }, currentValueLabel: { EmptyView() })
                    .progressViewStyle(.linear)
                    .tint(RG.red)
                    .labelsHidden()
                    .frame(height: 4)
                    .clipShape(RoundedRectangle(cornerRadius: 2, style: .continuous))
            }
        }
        .frame(height: 4)
    }
}

private struct RestControlsRow: View {
    let state: RestTimerAttributes.ContentState

    var body: some View {
        HStack(alignment: .center, spacing: 8) {
            if #available(iOS 17, *) {
                // TODO: LiveActivityIntent — −15 s
                PillLabel(text: "−15 s", foreground: .white, background: RG.gray)
            } else {
                PillLabel(text: "−15 s", foreground: .white, background: RG.gray)
            }

            VStack(spacing: 0) {
                Text("REPOS")
                    .font(.system(size: 10, weight: .heavy).width(.condensed))
                    .foregroundStyle(RG.white55)
                RestCountdownText(state: state)
                    .font(.system(size: 30, weight: .black).width(.condensed))
                    .monospacedDigit()
                    .foregroundStyle(RG.red)
            }
            .frame(maxWidth: .infinity)

            if #available(iOS 17, *) {
                // TODO: LiveActivityIntent — +15 s
                PillLabel(text: "+15 s", foreground: .white, background: RG.gray)
                // TODO: LiveActivityIntent — Passer
                PillLabel(text: "PASSER", foreground: .white, background: RG.red)
            } else {
                PillLabel(text: "+15 s", foreground: .white, background: RG.gray)
                PillLabel(text: "PASSER", foreground: .white, background: RG.red)
            }
        }
    }
}

private struct PillLabel: View {
    let text: String
    let foreground: Color
    let background: Color

    var body: some View {
        Text(text)
            .font(.system(size: 15, weight: text == "PASSER" ? .black : .heavy).width(.condensed))
            .foregroundStyle(foreground)
            .padding(.horizontal, 12)
            .frame(height: 32)
            .background(
                Capsule()
                    .fill(background)
            )
    }
}

private struct CheckButtonVisual: View {
    var body: some View {
        Image(systemName: "checkmark")
            .font(.system(size: 18, weight: .bold))
            .foregroundStyle(.white)
            .frame(width: 40, height: 40)
            .background(
                RoundedRectangle(cornerRadius: 12, style: .continuous)
                    .fill(RG.red)
            )
    }
}

private struct PauseIconVisual: View {
    var body: some View {
        Image(systemName: "pause.fill")
            .font(.system(size: 12, weight: .bold))
            .foregroundStyle(.white)
            .frame(width: 14, height: 16)
    }
}

// MARK: - Compact Dynamic Island

private struct CompactLeading: View {
    let state: RestTimerAttributes.ContentState

    var body: some View {
        Group {
            if state.phase == "repos",
               let start = state.restStartDate,
               let end = state.restEndDate,
               end > start {
                ZStack {
                    ProgressView(timerInterval: start...end, countsDown: true, label: { EmptyView() }, currentValueLabel: { EmptyView() })
                        .progressViewStyle(.circular)
                        .tint(RG.red)
                        .frame(width: 32, height: 32)
                    ExerciseThumb(key: state.exerciseImageKey, size: 24)
                }
                .frame(width: 32, height: 32)
            } else {
                ZStack {
                    Circle()
                        .stroke(RG.red, lineWidth: 1.5)
                        .frame(width: 24, height: 24)
                    ExerciseThumb(key: state.exerciseImageKey, size: 22)
                }
                .frame(width: 24, height: 24)
                .padding(.leading, 8)
            }
        }
    }
}

private struct CompactTrailing: View {
    let state: RestTimerAttributes.ContentState

    var body: some View {
        Group {
            if state.phase == "repos" {
                RestCountdownText(state: state)
                    .font(.system(size: 15, weight: .heavy).width(.condensed))
                    .monospacedDigit()
                    .foregroundStyle(RG.red)
                    .padding(.trailing, 8)
            } else {
                Text("\(state.setIndex)/\(state.setCount)")
                    .font(.system(size: 15, weight: .heavy).width(.condensed))
                    .monospacedDigit()
                    .foregroundStyle(.white)
                    .padding(.trailing, 8)
            }
        }
    }
}

// MARK: - Thumb / timers / formatters

private struct ExerciseThumb: View {
    let key: String?
    let size: CGFloat

    var body: some View {
        Group {
            if let key, !key.isEmpty, let uiImage = UIImage(named: key) {
                Image(uiImage: uiImage)
                    .resizable()
                    .aspectRatio(contentMode: .fill)
            } else {
                ZStack {
                    Circle().fill(RG.red)
                    Image(systemName: "dumbbell.fill")
                        .font(.system(size: size * 0.42, weight: .semibold))
                        .foregroundStyle(.white)
                }
            }
        }
        .frame(width: size, height: size)
        .clipShape(Circle())
    }
}

private struct SessionTimerText: View {
    let start: Date
    let paused: Bool

    var body: some View {
        if paused {
            Text(frozenClock(start))
        } else {
            Text(timerInterval: start...Date.distantFuture, countsDown: false)
        }
    }
}

private struct RestCountdownText: View {
    let state: RestTimerAttributes.ContentState

    var body: some View {
        if let end = state.restEndDate {
            Text(timerInterval: Date()...max(Date(), end), countsDown: true)
        } else {
            Text("0:00")
        }
    }
}

private func frozenClock(_ start: Date) -> String {
    formatClock(max(0, Int(Date().timeIntervalSince(start))))
}

private func formatClock(_ totalSec: Int) -> String {
    let s = max(0, totalSec)
    let m = s / 60
    let r = s % 60
    return "\(m):\(String(format: "%02d", r))"
}

private func weightLabel(_ kg: Double) -> String {
    if kg.rounded() == kg {
        return "\(Int(kg))"
    }
    return String(format: "%g", kg)
}

private func formatTotalKg(_ kg: Int) -> String {
    let formatter = NumberFormatter()
    formatter.numberStyle = .decimal
    formatter.groupingSeparator = "\u{202F}"
    formatter.usesGroupingSeparator = true
    return formatter.string(from: NSNumber(value: kg)) ?? "\(kg)"
}

@main
struct RestTimerLiveActivityWidgetBundle: WidgetBundle {
    var body: some Widget {
        RestTimerLiveActivityWidget()
        if #available(iOS 26.0, *) {
            RankedAlarmLiveActivity()
        }
    }
}
