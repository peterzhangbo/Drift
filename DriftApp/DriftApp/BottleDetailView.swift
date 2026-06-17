import SwiftUI

struct BottleDetailView: View {
    let bottle: Bottle
    @ObservedObject var locationManager: LocationManager
    @State private var comments: [Comment] = []
    @State private var newComment: String = ""
    @State private var isLoading = true
    @State private var showingReportSheet = false
    
    var body: some View {
        NavigationView {
            Group {
                if isLoading {
                    ProgressView("Opening bottle...")
                } else {
                    ScrollView {
                        VStack(alignment: .leading, spacing: 16) {
                            Text(bottle.content ?? "No content")
                                .padding()
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .background(Color(.systemGray6))
                                .cornerRadius(12)
                            
                            Divider()
                            
                            Text("Comments").font(.headline).padding(.horizontal)
                            
                            ForEach(comments) { comment in
                                VStack(alignment: .leading) {
                                    Text(comment.content)
                                    Text(comment.created_at).font(.caption).foregroundColor(.gray)
                                }
                                .padding(.horizontal)
                            }
                            
                            HStack {
                                TextField("Comment...", text: $newComment)
                                    .textFieldStyle(RoundedBorderTextFieldStyle())
                                
                                Button("Post") {
                                    postComment()
                                }
                                .disabled(newComment.isEmpty || !ProfanityFilter.isClean(newComment))
                            }
                            .padding()
                        }
                    }
                }
            }
            .navigationTitle("Message in a Bottle")
            .toolbar {
                Button("Report") { showingReportSheet = true }
            }
            .actionSheet(isPresented: $showingReportSheet) {
                ActionSheet(title: Text("Report"), buttons: [
                    .default(Text("Spam")) { report(reason: "spam") },
                    .default(Text("Abuse")) { report(reason: "abuse") },
                    .cancel()
                ])
            }
            .onAppear(perform: loadBottle)
        }
    }
    
    private func loadBottle() { /* existing logic */ }
    private func postComment() { /* existing logic updated to use APIService */ }
    private func report(reason: String) {
        APIService.shared.reportTarget(targetType: "bottle", targetId: bottle.id, reason: reason) { _ in }
    }
}
