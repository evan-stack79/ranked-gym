import ActivityKit
import Capacitor
import Foundation

@objc(RestTimerLiveActivityPlugin)
public class RestTimerLiveActivityPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "RestTimerLiveActivityPlugin"
    public let jsName = "RestTimerLiveActivity"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "start", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "update", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "end", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "isAvailable", returnType: CAPPluginReturnPromise),
    ]

    /// Opaque box so `Activity` (iOS 16.1+) is never a stored property type on a
    /// plugin compiled against the App deployment target (iOS 15.0).
    private var currentActivityBox: Any?

    @objc func isAvailable(_ call: CAPPluginCall) {
        if #available(iOS 16.2, *) {
            call.resolve(["available": ActivityAuthorizationInfo().areActivitiesEnabled])
        } else {
            call.resolve(["available": false])
        }
    }

    @objc func start(_ call: CAPPluginCall) {
        guard #available(iOS 16.2, *) else {
            call.reject("Live Activities require iOS 16.2+")
            return
        }

        guard let state = Self.contentState(from: call) else {
            call.reject("Invalid Live Activity payload")
            return
        }
        let sessionName = state.sessionName

        Task {
            await self.endCurrentActivity(dismissalPolicy: .immediate)

            let attributes = RestTimerAttributes(title: sessionName.isEmpty ? "Ranked Gym" : sessionName)

            do {
                let activity = try Activity.request(
                    attributes: attributes,
                    content: .init(state: state, staleDate: nil),
                    pushType: nil
                )
                self.currentActivityBox = activity
                call.resolve(["activityId": activity.id])
            } catch {
                call.reject("Unable to start Live Activity", nil, error)
            }
        }
    }

    @objc func update(_ call: CAPPluginCall) {
        guard #available(iOS 16.2, *) else {
            call.resolve()
            return
        }

        guard let state = Self.contentState(from: call) else {
            call.resolve()
            return
        }

        Task {
            if let activity = self.currentActivityBox as? Activity<RestTimerAttributes> {
                await activity.update(.init(state: state, staleDate: nil))
                call.resolve()
                return
            }

            // Resume after process death: attach to an existing activity or create one.
            if let existing = Activity<RestTimerAttributes>.activities.first {
                self.currentActivityBox = existing
                await existing.update(.init(state: state, staleDate: nil))
                call.resolve()
                return
            }

            let attributes = RestTimerAttributes(
                title: state.sessionName.isEmpty ? "Ranked Gym" : state.sessionName
            )
            do {
                let activity = try Activity.request(
                    attributes: attributes,
                    content: .init(state: state, staleDate: nil),
                    pushType: nil
                )
                self.currentActivityBox = activity
                call.resolve(["activityId": activity.id])
            } catch {
                call.resolve()
            }
        }
    }

    @objc func end(_ call: CAPPluginCall) {
        let immediate = call.getBool("immediate") ?? true

        Task {
            if #available(iOS 16.2, *) {
                await self.endCurrentActivity(
                    dismissalPolicy: immediate ? .immediate : .default
                )
            }
            call.resolve()
        }
    }

    @available(iOS 16.2, *)
    private func endCurrentActivity(dismissalPolicy: ActivityUIDismissalPolicy) async {
        if let activity = currentActivityBox as? Activity<RestTimerAttributes> {
            let finalState = activity.content.state
            await activity.end(
                .init(state: finalState, staleDate: nil),
                dismissalPolicy: dismissalPolicy
            )
            currentActivityBox = nil
            return
        }

        for activity in Activity<RestTimerAttributes>.activities {
            await activity.end(nil, dismissalPolicy: dismissalPolicy)
        }
        currentActivityBox = nil
    }

    @available(iOS 16.2, *)
    private static func contentState(from call: CAPPluginCall) -> RestTimerAttributes.ContentState? {
        let phase = call.getString("phase") ?? "seance"
        let sessionName = call.getString("sessionName") ?? "Séance"
        guard let sessionStartMs = call.getDouble("sessionStartDate") else { return nil }

        let restStartMs = call.getDouble("restStartDate")
        let restEndMs = call.getDouble("restEndDate")

        return RestTimerAttributes.ContentState(
            phase: phase,
            sessionName: sessionName,
            sessionStartDate: Date(timeIntervalSince1970: sessionStartMs / 1000.0),
            restStartDate: restStartMs.map { Date(timeIntervalSince1970: $0 / 1000.0) },
            restEndDate: restEndMs.map { Date(timeIntervalSince1970: $0 / 1000.0) },
            exerciseName: call.getString("exerciseName") ?? "",
            exerciseImageKey: call.getString("exerciseImageKey"),
            setIndex: max(1, call.getInt("setIndex") ?? 1),
            setCount: max(1, call.getInt("setCount") ?? 1),
            weightKg: call.getDouble("weightKg") ?? Double(call.getInt("weightKg") ?? 0),
            reps: max(0, call.getInt("reps") ?? 0),
            nextLabel: call.getString("nextLabel") ?? "",
            exoIndex: max(1, call.getInt("exoIndex") ?? 1),
            exoCount: max(1, call.getInt("exoCount") ?? 1),
            totalKg: max(0, call.getInt("totalKg") ?? 0)
        )
    }
}
