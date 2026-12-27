package kalfilla.movierecord.agent;

import java.awt.BorderLayout;
import java.awt.Color;
import java.awt.Font;
import java.awt.GridLayout;
import javax.swing.BorderFactory;
import javax.swing.DefaultListModel;
import javax.swing.JButton;
import javax.swing.JCheckBox;
import javax.swing.JLabel;
import javax.swing.JList;
import javax.swing.JPanel;
import javax.swing.JScrollPane;
import javax.swing.JTextArea;
import javax.swing.JTextField;

/** Swing + FlatLaf desktop panel sharing AgentCoreService with Javalin. */
public final class AgentMainPanel extends JPanel {
  private static final Color BG = new Color(0x0d, 0x13, 0x1f);
  private static final Color SURFACE = new Color(0x13, 0x1b, 0x29);
  private static final Color ACCENT = new Color(0x00, 0xe5, 0xff);
  private static final Color TEXT = new Color(0xf1, 0xf5, 0xf9);
  private static final Color MUTED = new Color(0x94, 0xa3, 0xb8);

  private final AgentCoreService core;
  private final JLabel statusLabel = new JLabel();
  private final JTextField serverUrlField = new JTextField();
  private final JLabel serverUrlFeedback = new JLabel(" ");
  private final JCheckBox allowMutationsBox = new JCheckBox("allow_mutations (write safety lock)");
  private final DefaultListModel<String> rootsModel = new DefaultListModel<>();
  private final JTextArea logArea = new JTextArea();

  public AgentMainPanel(AgentCoreService core) {
    this.core = core;
    setLayout(new BorderLayout(16, 16));
    setBackground(BG);
    setBorder(BorderFactory.createEmptyBorder(20, 20, 20, 20));

    JPanel header = new JPanel(new BorderLayout(0, 8));
    header.setBackground(BG);
    JPanel titleBlock = new JPanel(new GridLayout(2, 1, 0, 4));
    titleBlock.setBackground(BG);
    JLabel title = new JLabel("MovieRecord · Local Discovery Agent");
    title.setFont(new Font(Font.SANS_SERIF, Font.BOLD, 22));
    title.setForeground(ACCENT);
    statusLabel.setFont(new Font(Font.MONOSPACED, Font.PLAIN, 12));
    statusLabel.setForeground(MUTED);
    titleBlock.add(title);
    titleBlock.add(statusLabel);

    JPanel serverBar = new JPanel(new BorderLayout(8, 2));
    serverBar.setBackground(SURFACE);
    serverBar.setBorder(
        BorderFactory.createCompoundBorder(
            BorderFactory.createLineBorder(new Color(0x28, 0x34, 0x48)),
            BorderFactory.createEmptyBorder(8, 12, 8, 12)));
    JLabel urlLabel = new JLabel("Server URL:");
    urlLabel.setForeground(TEXT);
    urlLabel.setFont(new Font(Font.SANS_SERIF, Font.BOLD, 12));
    serverUrlField.setBackground(BG);
    serverUrlField.setForeground(TEXT);
    serverUrlField.setCaretColor(ACCENT);
    serverUrlField.setFont(new Font(Font.MONOSPACED, Font.PLAIN, 12));
    serverUrlField.setText(core.currentConfig().serverUrl());
    JButton saveUrlBtn = new JButton("Save URL");
    saveUrlBtn.addActionListener(
        e -> {
          try {
            core.updateConfig(null, null, serverUrlField.getText(), null);
            serverUrlFeedback.setForeground(new Color(0x34, 0xd3, 0x99));
            serverUrlFeedback.setText("Saved to agent.ini");
            refresh();
          } catch (IllegalArgumentException ex) {
            serverUrlFeedback.setForeground(new Color(0xf8, 0x71, 0x71));
            serverUrlFeedback.setText(ex.getMessage());
          }
        });
    serverUrlFeedback.setFont(new Font(Font.MONOSPACED, Font.PLAIN, 11));
    serverUrlFeedback.setForeground(MUTED);
    serverBar.add(urlLabel, BorderLayout.WEST);
    serverBar.add(serverUrlField, BorderLayout.CENTER);
    serverBar.add(saveUrlBtn, BorderLayout.EAST);
    serverBar.add(serverUrlFeedback, BorderLayout.SOUTH);

    header.add(titleBlock, BorderLayout.NORTH);
    header.add(serverBar, BorderLayout.SOUTH);
    add(header, BorderLayout.NORTH);

    JPanel center = new JPanel(new GridLayout(1, 2, 16, 0));
    center.setBackground(BG);

    JPanel leftCard = card("Allowed Roots & Safety");
    allowMutationsBox.setBackground(SURFACE);
    allowMutationsBox.setForeground(TEXT);
    allowMutationsBox.addActionListener(
        e -> {
          core.setAllowMutations(allowMutationsBox.isSelected());
          refresh();
        });
    JList<String> rootsList = new JList<>(rootsModel);
    rootsList.setBackground(BG);
    rootsList.setForeground(TEXT);
    rootsList.setFont(new Font(Font.MONOSPACED, Font.PLAIN, 12));
    leftCard.add(allowMutationsBox, BorderLayout.NORTH);
    leftCard.add(new JScrollPane(rootsList), BorderLayout.CENTER);

    JPanel rightCard = card("Outbound Heartbeat & Job Log");
    logArea.setEditable(false);
    logArea.setBackground(BG);
    logArea.setForeground(TEXT);
    logArea.setFont(new Font(Font.MONOSPACED, Font.PLAIN, 11));
    rightCard.add(new JScrollPane(logArea), BorderLayout.CENTER);

    center.add(leftCard);
    center.add(rightCard);
    add(center, BorderLayout.CENTER);

    JPanel footer = new JPanel(new BorderLayout());
    footer.setBackground(BG);
    JButton heartbeatBtn = new JButton("Send Heartbeat");
    heartbeatBtn.addActionListener(
        e -> {
          core.recordHeartbeat();
          refresh();
        });
    JLabel info =
        new JLabel(
            "Java 25 · Javalin 6 (127.0.0.1:"
                + core.currentConfig().port()
                + ") · Swing + FlatLaf");
    info.setForeground(MUTED);
    info.setFont(new Font(Font.MONOSPACED, Font.PLAIN, 11));
    footer.add(info, BorderLayout.WEST);
    footer.add(heartbeatBtn, BorderLayout.EAST);
    add(footer, BorderLayout.SOUTH);

    refresh();
  }

  private JPanel card(String heading) {
    JPanel p = new JPanel(new BorderLayout(8, 8));
    p.setBackground(SURFACE);
    p.setBorder(
        BorderFactory.createCompoundBorder(
            BorderFactory.createLineBorder(new Color(0x28, 0x34, 0x48)),
            BorderFactory.createEmptyBorder(12, 12, 12, 12)));
    JLabel l = new JLabel(heading);
    l.setForeground(TEXT);
    l.setFont(new Font(Font.SANS_SERIF, Font.BOLD, 14));
    p.add(l, BorderLayout.PAGE_START);
    return p;
  }

  public void refresh() {
    var s = core.status();
    statusLabel.setText(
        s.agentName()
            + " · "
            + s.hostLabel()
            + " · paired="
            + s.paired()
            + " · allow_mutations="
            + s.allowMutations()
            + " · heartbeat="
            + (s.lastHeartbeat().isBlank() ? "never" : s.lastHeartbeat()));
    if (!serverUrlField.hasFocus()) {
      serverUrlField.setText(s.serverUrl());
    }
    allowMutationsBox.setSelected(s.allowMutations());
    rootsModel.clear();
    s.allowedRoots().forEach(rootsModel::addElement);
    logArea.setText(String.join("\n", s.recentLogs()));
  }
}
